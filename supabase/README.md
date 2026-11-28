# Backend Studio Legale Introcaso

Questa cartella contiene lo schema iniziale Supabase e la funzione server per l'assistente AI.

## Configurazione richiesta prima dell'uso reale
1. Creare un progetto Supabase dedicato allo Studio, con regione UE (preferibilmente Francoforte).
2. Eseguire in ordine le migration `migrations/202611280001_studio_records.sql` e `migrations/202611280002_private_documents.sql` nell'SQL Editor.
3. Attivare autenticazione email/password e creare manualmente l'utente proprietario dello Studio; disattivare le registrazioni pubbliche.
4. Impostare i secrets della Edge Function: `OPENAI_API_KEY` e, se necessario, `OPENAI_MODEL`. Le chiavi Supabase di sistema sono fornite dall'ambiente.
5. Distribuire la funzione `legal-assistant`.
6. Copiare nel file `app/mobile/config.js` il Project URL e la publishable/anon key. Questi sono valori client; non inserire mai la service_role key.
7. Configurare il Windows desktop per usare lo stesso progetto e la stessa autenticazione. Nell'app Windows aprire Assistente AI → Sincronizzazione iPhone e Windows, inserire Project URL, chiave pubblica ed account Studio.
8. Pubblicare la cartella `app/mobile` su GitHub Pages dopo aver abilitato Pages nelle impostazioni del repository (Source: GitHub Actions). Il workflow `.github/workflows/deploy-mobile-pwa.yml` pubblica la PWA.
9. Verificare su due dispositivi di test creazione, modifica, cancellazione, sessione scaduta, recupero backup e accesso ai documenti prima di caricare dati reali.

## Protezione
- La tabella usa Row Level Security e ogni riga è vincolata a `auth.uid()`.
- La chiave OpenAI resta nei secrets server, non nel browser o nel repository.
- Il service role non deve essere inserito in `config.js`, nel client o nel repository.
- Prima di caricare fascicoli reali, completare backup, retention, cifratura documentale, accordi e verifiche GDPR/segredo professionale.
- La PWA non conserva una copia persistente dei fascicoli sul dispositivo; richiede connessione e nuovo accesso quando la sessione termina. Non è una modalità offline.
- I documenti sono in un bucket privato, con policy che limitano l'accesso alla cartella UUID dell'utente; limite iniziale di upload 25 MB.
- Non sincronizzare file o documenti riservati fino all'attivazione dello storage privato, delle regole RLS e delle procedure di cancellazione/backup.

La sincronizzazione Windows↔iPhone non è considerata attiva finché l'app Windows non viene aggiornata per leggere/scrivere su questa stessa tabella e finché il progetto Supabase non è configurato e collaudato.


## Sessioni e sicurezza locale
La PWA e l'app Windows usano `persistSession:false`: le credenziali non vengono memorizzate dal client per riaprire automaticamente la sessione. L'utente deve autenticarsi nuovamente dopo la chiusura dell'app. Il database cloud è protetto da RLS; la cartella ATTI locale Windows preesistente continua invece a usare le modalità di archiviazione già descritte nel README dell'app e non è cifrata automaticamente da questa integrazione.
