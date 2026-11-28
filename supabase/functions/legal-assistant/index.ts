import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 try{
  const auth=req.headers.get("Authorization");
  if(!auth)throw new Error("Autenticazione richiesta.");
  const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const client=createClient(url,anon,{global:{headers:{Authorization:auth}}});
  const {data:{user},error:userError}=await client.auth.getUser();
  if(userError||!user)throw new Error("Sessione non valida.");
  const key=Deno.env.get("OPENAI_API_KEY");if(!key)throw new Error("Chiave OpenAI non configurata sul server.");
  const body=await req.json(),messages=Array.isArray(body.messages)?body.messages:[];
  if(!messages.length||messages.length>40)throw new Error("Cronologia non valida.");
  const safe=messages.map((m:any)=>{if(!["user","assistant"].includes(m.role)||typeof m.content!=="string")throw new Error("Messaggio non valido.");return {role:m.role,content:m.content.slice(0,40000)};});
  const instructions="Sei l'assistente giuridico personale dello Studio Legale Introcaso e supporti un avvocato che esercita in Italia. Rispondi in italiano giuridico, con precisione, stile professionale e discorsivo. Per gli atti usa paragrafi articolati, evita grassetti ed elenchi nel corpo salvo necessità o richiesta. Non inventare fatti, documenti, norme, sentenze, massime, numeri, date, importi, allegati o termini. Distingui fatti documentati, allegazioni, contestazioni, inferenze e dati mancanti. Privilegia fonti primarie e istituzionali quando la ricerca è richiesta. Per ogni precedente indica estremi e fonte solo se verificati. Non dichiarare di aver consultato banche dati non effettivamente accessibili. Non dichiarare un atto pronto per il deposito: ogni elaborato richiede controllo dell'avvocato. Non inviare, depositare o notificare atti. Scrivi con naturalezza e voce professionale riconoscibile: evita formule stereotipate, enfasi generica, aggettivi celebrativi, transizioni meccaniche, ripetizioni, triadi retoriche ricorrenti, parallelismi artificiali, introduzioni e conclusioni prefabbricate. Varia la sintassi e privilegia argomentazioni concrete. Per gli atti giudiziari mantieni linguaggio forense italiano, discorsivo e preciso, senza grassetto salvo richiesta.";
  const payload:any={model:Deno.env.get("OPENAI_MODEL")||"gpt-5.4-mini",instructions,store:false,input:safe};
  if(body.webSearch){payload.tools=[{type:"web_search",search_context_size:"high",...(body.officialOnly?{filters:{allowed_domains:["normattiva.it","gazzettaufficiale.it","cortedicassazione.it","cortecostituzionale.it","giustizia-amministrativa.it","giustizia.it","eur-lex.europa.eu","curia.europa.eu"]}}:{})}];payload.tool_choice="required";payload.include=["web_search_call.action.sources"];}
  const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json();if(!response.ok)throw new Error(result?.error?.message||"Errore API OpenAI");
  const parts=(result.output||[]).flatMap((x:any)=>x.content||[]).filter((x:any)=>x.type==="output_text");
  const text=parts.map((x:any)=>x.text).join("\n").trim();const citations=parts.flatMap((x:any)=>(x.annotations||[]).filter((a:any)=>a.type==="url_citation"&&a.url).map((a:any)=>({title:a.title||a.url,url:a.url})));
  return new Response(JSON.stringify({text,citations}),{headers:{...cors,"Content-Type":"application/json"}});
 }catch(e){return new Response(JSON.stringify({error:e.message||"Errore interno"}),{status:400,headers:{...cors,"Content-Type":"application/json"}});}
});