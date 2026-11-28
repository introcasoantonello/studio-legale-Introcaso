import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cfg=window.INTROCASO_CONFIG||{};
const ready=Boolean(cfg.supabaseUrl&&cfg.supabaseAnonKey);
const supabase=ready?createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TYPES=["fascicoli","atti","scadenze","modelli"];
let current="home",records={fascicoli:[],atti:[],scadenze:[],modelli:[]},session=null,chat=[];
const localKey="introcaso_mobile_cache_v1";
function setStatus(t){$("#sync-state").textContent=t;}
function cache(){try{localStorage.setItem(localKey,JSON.stringify(records));}catch(e){setStatus("Cache locale non disponibile");}}
function loadCache(){try{const x=JSON.parse(localStorage.getItem(localKey)||"{}");for(const t of TYPES)records[t]=Array.isArray(x[t])?x[t]:[];}catch{}}
function showLogin(msg=""){ $("#login").hidden=false;$("#app").hidden=true;$("#login-status").textContent=msg;}
function showApp(){ $("#login").hidden=true;$("#app").hidden=false;render();}
async function syncAll(){
 if(!session||!supabase){setStatus("Configurazione cloud necessaria");return;}
 setStatus("Sincronizzazione…");
 try{
  const {data,error}=await supabase.from("studio_records").select("id,record_type,data,updated_at,deleted_at").eq("user_id",session.user.id);
  if(error)throw error;
  const remote={};for(const t of TYPES)remote[t]=[];const deletedIds=new Set((data||[]).filter(row=>row.deleted_at).map(row=>row.id));
  for(const row of data||[]){if(!TYPES.includes(row.record_type)||row.deleted_at)continue;remote[row.record_type].push({...row.data,_cloudId:row.id,_updatedAt:row.updated_at});}
  for(const t of TYPES){
   const local=(records[t]||[]).filter(x=>!x._cloudId||!deletedIds.has(x._cloudId)),byId=new Map(local.filter(x=>x._cloudId).map(x=>[x._cloudId,x]));
   for(const r of remote[t]){const l=byId.get(r._cloudId);if(!l||String(r._updatedAt||"")>String(l._updatedAt||""))byId.set(r._cloudId,r);}
   const merged=[...byId.values()];
   for(const x of local.filter(x=>!x._cloudId)){x._cloudId=crypto.randomUUID();x._updatedAt=new Date().toISOString();merged.push(x);}
   records[t]=merged;
   const rows=merged.map(x=>{const data={...x};delete data._cloudId;delete data._updatedAt;return{id:x._cloudId,user_id:session.user.id,record_type:t,data,updated_at:x._updatedAt||new Date().toISOString(),deleted_at:null};});
   if(rows.length){const up=await supabase.from("studio_records").upsert(rows,{onConflict:"id"});if(up.error)throw up.error;}
  }
  cache();setStatus("Sincronizzato · "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}));render();
 }catch(e){setStatus("Sync non riuscita: "+(e.message||"errore"));}
}
async function saveRecord(type,obj){
 const id=obj._cloudId||crypto.randomUUID(),now=new Date().toISOString();
 const payload={...obj};delete payload._cloudId;delete payload._updatedAt;
 const row={id,user_id:session.user.id,record_type:type,data:payload,updated_at:now,deleted_at:null};
 const {error}=await supabase.from("studio_records").upsert(row,{onConflict:"id"});
 if(error)throw error;
 const next={...payload,_cloudId:id,_updatedAt:now};
 const index=records[type].findIndex(x=>x._cloudId===id);
 if(index>=0)records[type][index]=next;else records[type].unshift(next);
 cache();setStatus("Salvato e sincronizzato");render();
}
async function deleteRecord(type,id){
 const {error}=await supabase.from("studio_records").update({deleted_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id).eq("user_id",session.user.id);
 if(error)throw error;records[type]=records[type].filter(x=>x._cloudId!==id);cache();render();
}
function panel(title,body){return `<section class="panel"><h2>${title}</h2>${body}</section>`;}
function list(type){
 const a=records[type];if(!a.length)return panel("Elementi salvati","<p class='muted'>Nessun elemento registrato.</p>");
 return panel("Elementi salvati",a.map(x=>`<div class="item"><strong>${esc(x.titolo||x.rg||x.descrizione||"Senza titolo")}</strong><p class="muted">${esc(x.parte||x.ufficio||x.data||x.tipo||"")}</p>${x.testo?`<p>${esc(x.testo.slice(0,240))}${x.testo.length>240?"…":""}</p>`:""}<button class="action light" data-delete="${esc(x._cloudId)}" data-type="${type}">Elimina</button></div>`).join(""));
}
function bindDeletes(){document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Eliminare questo elemento da tutti i dispositivi?"))return;try{await deleteRecord(b.dataset.type,b.dataset.delete);}catch(e){alert(e.message);}});}
function render(){
 const title={home:"Panoramica",fascicoli:"Fascicoli",redazione:"Redazione atti",atti:"Archivio atti",scadenze:"Scadenziario",assistente:"Assistente AI",ricerca:"Ricerca giuridica",documenti:"Cartella ATTI",archivio:"Archivio modelli",calcoli:"Compensi e calcoli",banche:"Banche dati"};$("#page-title").textContent=title[current]||"Studio";
 let html="";
 if(current==="home")html=`<div class="grid"><div class="card"><h3>Fascicoli</h3><div class="metric">${records.fascicoli.length}</div></div><div class="card"><h3>Bozze</h3><div class="metric">${records.atti.length}</div></div><div class="card"><h3>Scadenze</h3><div class="metric">${records.scadenze.length}</div></div></div>`+panel("Benvenuto","<p>Area personale dello Studio Legale Introcaso. Le modifiche vengono sincronizzate con il computer quando il collegamento cloud è configurato.</p><button class='action gold' data-goto='fascicoli'>Nuovo fascicolo</button><button class='action' data-goto='assistente'>Apri assistente AI</button>");
 if(current==="fascicoli")html=panel("Nuovo fascicolo",`<form id="f-form"><label>Numero R.G. / riferimento</label><input name="rg" required><label>Autorità giudiziaria</label><input name="ufficio"><label>Parte assistita</label><input name="parte" required><label>Controparte</label><input name="controparte"><label>Materia</label><input name="materia"><label>Giudice / sezione</label><input name="giudice"><label>Annotazioni</label><textarea name="note"></textarea><button class="primary">Salva fascicolo</button></form>`)+list("fascicoli");
 if(current==="redazione")html=panel("Redazione assistita",`<label>Area giuridica</label><select id="draft-area"><option>Diritto civile e processo civile</option><option>Diritto penale e procedura penale</option><option>Processo penale minorile</option><option>Diritto amministrativo e processo TAR</option><option>Famiglia e tutela dei minori</option><option>Lavoro e previdenza</option><option>Esecuzione civile e recupero crediti</option><option>Responsabilità civile e infortunistica</option><option>Societario e contratti</option></select><label>Tipo di atto / attività</label><select id="draft-kind"><option>Parere e inquadramento giuridico</option><option>Ricorso / atto introduttivo</option><option>Comparsa di costituzione e risposta</option><option>Memoria difensiva / illustrativa</option><option>Note scritte</option><option>Atto di appello</option><option>Ricorso per Cassazione</option><option>Istanza al giudice</option><option>Denuncia-querela</option><option>Opposizione alla richiesta di archiviazione ex art. 410 c.p.p.</option><option>Ricorso al TAR / ottemperanza</option><option>Decreto ingiuntivo / opposizione</option><option>Precetto / pignoramento</option><option>Sfratto</option><option>Separazione / divorzio / affidamento</option><option>Diffida / messa in mora</option></select><label>Rito, fase e ufficio giudiziario</label><input id="draft-procedure" placeholder="Es. rito ordinario, Tribunale di Matera"><label>Obiettivo e istruzioni</label><textarea id="draft-goal"></textarea><label>Fatti e documenti del caso</label><textarea id="draft-facts" style="min-height:180px"></textarea><button id="draft-start" class="primary">Avvia redazione con AI</button>`);
 if(current==="atti")html=panel("Nuova bozza",`<form id="a-form"><label>Titolo dell'atto</label><input name="titolo" required><label>Tipologia</label><select name="tipo"><option>Civile</option><option>Penale</option><option>Penale minorile</option><option>Amministrativo / TAR</option><option>Famiglia</option><option>Lavoro / previdenza</option><option>Esecuzione civile</option><option>Stragiudiziale</option></select><label>Fascicolo / R.G.</label><input name="rg"><label>Testo</label><textarea name="testo" required></textarea><button class="primary">Salva bozza</button></form>`)+list("atti");
 if(current==="scadenze")html=panel("Nuova scadenza",`<form id="s-form"><label>Descrizione</label><input name="descrizione" required><label>Data</label><input type="date" name="data" required><label>Fascicolo / R.G.</label><input name="rg"><label>Note sul calcolo</label><textarea name="note"></textarea><button class="primary">Salva promemoria</button></form>`)+list("scadenze");
 if(current==="assistente")html=panel("Assistente giuridico AI",`<p class="muted">La chiave OpenAI non viene inserita nell'iPhone: le richieste passano da una funzione server protetta. La funzione sarà attivata dopo la configurazione del progetto cloud.</p><div id="chat" class="chat">${chat.map(m=>`<div class="bubble ${m.role}">${esc(m.content)}${m.citations?.length?`<div class="source">${m.citations.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a>`).join("")}</div>`:""}</div>`).join("")||"Scrivi il tuo quesito giuridico."}</div><label>La tua richiesta</label><textarea id="question" placeholder="Descrivi il caso o chiedi di redigere un atto…"></textarea><button id="ask-ai" class="primary">Invia all'assistente</button><p id="ai-status" class="status"></p>`);
 if(current==="ricerca")html=panel("Ricerca normativa e giurisprudenziale",`<label>Questione giuridica</label><textarea id="research-question" placeholder="Indica il quesito da approfondire…"></textarea><label>Fonti</label><select id="research-scope"><option value="official">Solo fonti istituzionali</option><option value="wide">Ricerca web ampia</option></select><button id="research-start" class="primary">Avvia ricerca con fonti</button>`);
 if(current==="documenti")html=panel("Cartella ATTI cloud",`<p class="muted">Archivio privato collegato al tuo account. Carica PDF, DOCX o altri documenti. L'accesso allo storage viene attivato con il backend; non caricare fascicoli reali finché non è stata completata la verifica delle regole di accesso e della riservatezza.</p><input id="document-file" type="file"><button id="document-upload" class="primary">Carica documento</button><p id="document-status" class="status"></p><div id="document-list"></div>`);
 if(current==="archivio")html=panel("Archivio modelli",`<form id="m-form"><label>Nome modello</label><input name="titolo" required><label>Materia / tipologia</label><input name="tipo"><label>Testo modello anonimizzato</label><textarea name="testo" required></textarea><button class="primary">Salva modello</button></form>`)+list("modelli");
 if(current==="calcoli")html=panel("Calcolo compensi e spese",`<div class="grid"><div><label>Compenso (€)</label><input id="comp" type="number" step=".01" value="1000"></div><div><label>Spese generali (%)</label><input id="sg" type="number" step=".01" value="15"></div><div><label>CPA (%)</label><input id="cpa" type="number" step=".01" value="4"></div><div><label>IVA (%)</label><input id="iva" type="number" step=".01" value="22"></div></div><button id="calc" class="primary">Calcola</button><p id="calc-result" class="status"></p><p class="muted">Calcolo aritmetico: verificare regime fiscale e applicabilità delle singole voci.</p>`);
 if(current==="banche")html=panel("Banche dati giuridiche",`<div class="item"><a href="https://bdp.giustizia.it/search/standard?target=provvedimento&sort_field=data&sort_order=desc" target="_blank" rel="noopener">Banca Dati di Merito – Ministero della Giustizia</a></div><div class="item"><a href="https://www.italgiure.giustizia.it/" target="_blank" rel="noopener">ITALGIURE</a></div><div class="item"><a href="https://www.normattiva.it/" target="_blank" rel="noopener">Normattiva</a></div><div class="item"><a href="https://www.gazzettaufficiale.it/" target="_blank" rel="noopener">Gazzetta Ufficiale</a></div><div class="item"><a href="https://www.giustizia-amministrativa.it/" target="_blank" rel="noopener">Giustizia amministrativa</a></div>`);
 if(current==="altro")html=panel("Altri servizi",`<div class="item"><strong>Ricerca giuridica</strong><p>Ricerca normativa e giurisprudenziale con fonti istituzionali: in attivazione.</p></div><div class="item"><strong>Banche dati</strong><p><a href="https://bdp.giustizia.it/search/standard?target=provvedimento&sort_field=data&sort_order=desc" target="_blank" rel="noopener">Banca Dati di Merito</a> · <a href="https://www.italgiure.giustizia.it/" target="_blank" rel="noopener">Italgiure</a></p></div><div class="item"><strong>Compensi e calcoli</strong><p>Calcolo aritmetico in preparazione.</p></div><div class="item"><strong>Cartella ATTI</strong><p>I documenti locali di Windows restano sul PC; la condivisione documentale sicura sarà aggiunta tramite archivio cloud cifrato.</p></div><div class="item"><strong>Account</strong><p>${esc(session?.user?.email)}</p></div>`);
 $("#view").innerHTML=html;bindDeletes();
 document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>go(b.dataset.goto));
 const forms=[["f-form","fascicoli"],["a-form","atti"],["s-form","scadenze"]];
 for(const [id,type] of forms){const f=$("#"+id);if(f)f.onsubmit=async e=>{e.preventDefault();const obj=Object.fromEntries(new FormData(f));try{await saveRecord(type,obj);}catch(err){alert("Salvataggio non riuscito: "+err.message);}};}
 if($("#ask-ai"))$("#ask-ai").onclick=()=>askAI();
 if($("#draft-start"))$("#draft-start").onclick=()=>{const facts=$("#draft-facts").value,goal=$("#draft-goal").value;if(!facts.trim()&&!goal.trim()){alert("Inserisci i fatti o le istruzioni redazionali.");return;}const prompt="Redigi un elaborato giuridico per un avvocato italiano.\nAREA: "+$("#draft-area").value+"\nATTO: "+$("#draft-kind").value+"\nRITO/FASE/UFFICIO: "+$("#draft-procedure").value+"\nOBIETTIVO: "+goal+"\nFATTI E DOCUMENTI:\n"+facts+"\n\nISTRUZIONI: usa linguaggio forense italiano, discorsivo e preciso. Non inventare fatti, date, norme, precedenti o documenti. Distingui allegazioni, fatti documentati e dati mancanti. Rispetta rito e fase; segnala le verifiche necessarie. Evita formule stereotipate, enfasi generica e ripetizioni. Non dichiarare l'atto pronto per il deposito.";askAI(prompt,false,false);};
 if($("#research-start"))$("#research-start").onclick=()=>{const q=$("#research-question").value.trim();if(!q){alert("Inserisci il quesito da ricercare.");return;}askAI("Svolgi una ricerca giuridica italiana aggiornata sul seguente quesito: "+q+". Individua normativa vigente e giurisprudenza pertinente; privilegia fonti primarie e istituzionali. Indica per ogni precedente gli estremi e il collegamento solo se verificati; distingui testo integrale, massima e riferimento. Non inventare fonti. Esponi anche eventuali orientamenti contrari e le verifiche residue.",true,$("#research-scope").value==="official");};
 if($("#calc"))$("#calc").onclick=()=>{const c=+$("#comp").value,g=+$("#sg").value/100,p=+$("#cpa").value/100,i=+$("#iva").value/100,base=c+c*g,cpa=base*p,iva=(base+cpa)*i;$("#calc-result").textContent="Compenso € "+c.toFixed(2)+" · Spese generali € "+(c*g).toFixed(2)+" · CPA € "+cpa.toFixed(2)+" · IVA € "+iva.toFixed(2)+" · Totale € "+(base+cpa+iva).toFixed(2);};
 if($("#m-form"))$("#m-form").onsubmit=async e=>{e.preventDefault();try{await saveRecord("modelli",Object.fromEntries(new FormData(e.target)));}catch(err){alert(err.message);}};
 if($("#document-upload")){$("#document-upload").onclick=async()=>{const file=$("#document-file").files[0];if(!file)return alert("Seleziona un documento.");const status=$("#document-status");status.textContent="Caricamento…";try{const path=session.user.id+"/"+crypto.randomUUID()+"-"+file.name;const up=await supabase.storage.from("studio-documents").upload(path,file,{upsert:false});if(up.error)throw up.error;const meta=await supabase.from("studio_documents").insert({owner_id:session.user.id,name:file.name,path,size:file.size,mime_type:file.type});if(meta.error)throw meta.error;status.textContent="Documento caricato nell'archivio privato.";await refreshDocuments();}catch(err){status.textContent="Errore: "+err.message;}};refreshDocuments();}

}
function go(v){current=v;document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("active",b.dataset.view===v));render();}
async function askAI(promptOverride=null,webSearch=false,officialOnly=false){
 const q=promptOverride||$("#question")?.value.trim();if(!q)return;
 chat.push({role:"user",content:q});go("assistente");
 const status=$("#ai-status");if(status)status.textContent="L'assistente sta elaborando…";
 const button=$("#ask-ai");if(button)button.disabled=true;
 try{
  const {data,error}=await supabase.functions.invoke("legal-assistant",{body:{messages:chat,webSearch,officialOnly}});
  if(error)throw error;
  chat.push({role:"assistant",content:data.text||"Nessuna risposta.",citations:data.citations||[]});
  render();if($("#ai-status"))$("#ai-status").textContent="Risposta ricevuta.";
 }catch(e){if($("#ai-status"))$("#ai-status").textContent="Errore assistente: "+(e.message||"verificare la funzione server");}
 finally{if($("#ask-ai"))$("#ask-ai").disabled=false;}
}
async function refreshDocuments(){
 const out=$("#document-list");if(!out)return;out.textContent="Caricamento…";
 const {data,error}=await supabase.from("studio_documents").select("id,name,path,size,created_at").order("created_at",{ascending:false});
 if(error){out.textContent="Archivio non disponibile: "+error.message;return;}
 out.innerHTML=(data||[]).map(d=>`<div class="item"><strong>${esc(d.name)}</strong><p class="muted">${Math.round((d.size||0)/1024)} KB · ${new Date(d.created_at).toLocaleDateString("it-IT")}</p><button class="action light" data-doc-download="${d.id}">Scarica</button><button class="action light danger" data-doc-delete="${d.id}">Elimina</button></div>`).join("")||"Nessun documento caricato.";
 out.querySelectorAll("[data-doc-download]").forEach(b=>b.onclick=async()=>{const d=data.find(x=>x.id===b.dataset.docDownload);const {data:link,error}=await supabase.storage.from("studio-documents").createSignedUrl(d.path,60);if(error){alert(error.message);return;}window.open(link.signedUrl,"_blank","noopener");});
 out.querySelectorAll("[data-doc-delete]").forEach(b=>b.onclick=async()=>{const d=data.find(x=>x.id===b.dataset.docDelete);if(!confirm("Eliminare il documento dall'archivio cloud?"))return;const rm=await supabase.storage.from("studio-documents").remove([d.path]);if(rm.error){alert(rm.error.message);return;}const del=await supabase.from("studio_documents").delete().eq("id",d.id);if(del.error){alert(del.error.message);return;}refreshDocuments();});
}
$("#tabs").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(b)go(b.dataset.view);});
$("#sync-now").onclick=syncAll;
$("#login-btn").onclick=async()=>{
 if(!ready){showLogin("Configurazione cloud non ancora inserita. Prima occorre creare il progetto sicuro dello Studio.");return;}
 const email=$("#email").value.trim(),password=$("#password").value;
 $("#login-btn").disabled=true;$("#login-status").textContent="Accesso…";
 try{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;session=data.session;showApp();await syncAll();}
 catch(e){$("#login-status").textContent="Accesso non riuscito: "+e.message;}finally{$("#login-btn").disabled=false;}
};
$("#logout").onclick=async()=>{await supabase.auth.signOut();session=null;showLogin("Sessione terminata.");};
loadCache();
if(ready){
 supabase.auth.getSession().then(async({data})=>{session=data.session;if(session){showApp();await syncAll();}else showLogin();});
 supabase.auth.onAuthStateChange((_event,s)=>{session=s;if(!s)showLogin();});
}else showLogin("La PWA è pronta, ma il collegamento al database protetto deve ancora essere configurato.");
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
