# PWA Studio Legale Introcaso

Questa cartella contiene l'app web installabile su iPhone.

## Pubblicazione
1. Unire il ramo di sviluppo in `main`.
2. In GitHub aprire Settings → Pages e scegliere **GitHub Actions** come source.
3. Il workflow `.github/workflows/deploy-mobile-pwa.yml` pubblica la cartella.
4. L'indirizzo predefinito sarà `https://introcasoantonello.github.io/studio-legale-Introcaso/`.

## Configurazione
- Creare il progetto Supabase e applicare entrambe le migration in `/supabase/migrations`.
- Creare l'utente Studio e disabilitare le registrazioni pubbliche.
- Distribuire la Edge Function `legal-assistant` e configurare il secret `OPENAI_API_KEY`.
- Inserire Project URL e chiave anon/publishable in `config.js`.
- Configurare anche l'app Windows con lo stesso progetto, come descritto in `/supabase/README.md`.

## Installazione su iPhone
1. Aprire l'indirizzo PWA in Safari.
2. Toccare Condividi.
3. Scegliere Aggiungi alla schermata Home.
4. Avviare l'icona Studio Legale Introcaso e accedere con le credenziali create per lo Studio.

## Moduli
Fascicoli, redazione assistita, archivio atti, scadenziario, assistente AI, ricerca giuridica, archivio modelli, archivio documentale cloud, calcoli e collegamenti alle banche dati.

## Avvertenze
La PWA richiede connessione e autenticazione. La sincronizzazione funziona solo dopo la configurazione del backend e del desktop Windows. Non usare dati reali di clienti prima del collaudo, della verifica delle policy, del backup, della protezione dei dispositivi e della valutazione GDPR/segreto professionale. L'archivio documentale cloud è privato e le policy limitano l'accesso al proprietario autenticato.
