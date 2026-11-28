# Studio Legale Introcaso — applicazione Windows

## Installazione
Il workflow GitHub Actions compila automaticamente l'installer Windows. Aprire la scheda Actions del repository, selezionare l'esecuzione completata e scaricare l'artefatto **Studio-Legale-Introcaso-Windows-Installer**. Estrarre lo ZIP e avviare il file Setup `.exe`.

## Moduli

Versione 1.6.1: aggiunge una direttiva redazionale globale alle istruzioni API dell'assistente, attiva in ogni conversazione e in tutti i moduli di redazione. Evita formule stereotipate, enfasi generica, ripetizioni e transizioni meccaniche; privilegia uno stile naturale, concreto e professionale, senza alterare precisione giuridica o contenuti documentali. La direttiva è applicata dal processo principale Electron, non dipende dal prompt manuale. Restano incluse tutte le funzioni della versione 1.6.0: analisi strutturata di fascicoli da 1 a 4 documenti, confronto documentale, controllo qualità giuridico-processuale delle bozze e prompt rafforzati per ricerca e redazione. Include OCR locale dei PDF scannerizzati (fino a 30 pagine per documento) e accesso integrato alla Banca Dati di Merito del Ministero della Giustizia. Il modello linguistico italiano OCR viene scaricato al primo utilizzo e richiede una connessione internet per il download iniziale.
Fascicoli, redazione assistita, assistente GPT integrato, ricerca giuridica online con fonti, scadenziario, calcoli aritmetici, archivio modelli e collegamento alla cartella ATTI locale.

### Redazione assistita multidisciplinare
La sezione **Redazione atti** comprende percorsi guidati per diritto civile e processo civile; diritto penale e procedura penale; processo penale minorile; diritto amministrativo e processo davanti al TAR; famiglia e tutela dei minori; lavoro e previdenza; esecuzione civile e recupero crediti; esecuzione penale e sorveglianza; responsabilità civile e infortunistica; societario e contratti. Tra le tipologie selezionabili sono inclusi denuncia-querela, opposizione all'archiviazione ex art. 410 c.p.p., memoria difensiva, atti cautelari e di riesame, impugnazioni penali, atti per esecuzione e sorveglianza, oltre agli atti civili e amministrativi. Il percorso genera una richiesta strutturata per l'assistente GPT usando esclusivamente i fatti e le istruzioni inseriti dall'utente. L'atto prodotto richiede sempre controllo professionale e verifica delle fonti e dei termini.

## Assistente GPT e configurazione API
1. Creare una API key nel proprio progetto OpenAI Platform.
2. Aprire **Assistente AI** nell'applicazione.
3. Incollare la chiave nel campo dedicato e premere **Salva chiave in modo cifrato**.
4. Il campo modello propone `gpt-5.4-mini` come valore iniziale. Verificare che il modello sia abilitato nel proprio progetto API; se non disponibile, sostituirlo con un identificativo effettivamente presente nella piattaforma.
5. Scrivere la richiesta e premere **Invia a GPT**.

La chiave è cifrata tramite Electron `safeStorage` e Windows DPAPI e viene conservata nel profilo utente dell'app, non nel repository e non nel renderer. La chiave non viene restituita all'interfaccia. È possibile rimuoverla dal pulsante dedicato. Se la protezione del sistema non è disponibile, il programma rifiuta di salvarla in chiaro.

L'applicazione invia le richieste all'endpoint OpenAI Responses API con `store:false`. Le conversazioni sono conservate in memoria nella finestra corrente e non vengono salvate automaticamente in localStorage. La trasmissione al servizio OpenAI è necessaria per ricevere risposte: non è un modello offline.

## Costi e account
La fatturazione API è separata dall'abbonamento ChatGPT. L'uso dipende dal modello selezionato, dai token e dalle condizioni del progetto API. Verificare prezzi, limiti e disponibilità del modello nella piattaforma OpenAI prima dell'uso.

## Dati, riservatezza e sicurezza
I dati dei fascicoli, delle bozze e dello scadenzario già gestiti dall'applicazione sono conservati nel profilo locale del browser Electron. In questa versione non sono cifrati. La chiave API è invece cifrata dal sistema operativo. I messaggi inviati all'API vengono trasmessi a OpenAI; `store:false` richiede di non conservare la risposta come oggetto API, ma non equivale a una garanzia generale di zero retention per ogni trattamento. Valutare sempre le impostazioni del progetto e i termini applicabili.

Non inviare dati identificativi, sanitari o coperti da segreto professionale senza aver valutato necessità, anonimizzazione, base giuridica e misure di sicurezza. Predisporre backup protetti. Non inserire mai chiavi API nel codice o su GitHub.

## Limiti professionali
I collegamenti HTTPS alle fonti istituzionali e a ChatGPT si aprono nel browser esterno. Il modulo non deposita atti, non effettua notifiche e non sostituisce la verifica professionale. Normativa, giurisprudenza, termini e bozze devono essere controllati dall'avvocato.


## Cartella locale ATTI
Dal menu **Cartella ATTI** selezionare una cartella sul PC. Il percorso viene memorizzato localmente nel profilo dell'app. La scansione include PDF, DOCX, TXT e RTF (massimo 2.000 file; massimo 10 MB per documento). È possibile cercare parole nel testo dei documenti e aggiungere manualmente un documento alla chat GPT. Il contenuto viene trasmesso a OpenAI soltanto quando si invia la conversazione, non durante la scansione. I file DOC legacy e i PDF protetti da password non sono leggibili in questa versione. I PDF immagine vengono sottoposti a OCR in italiano, entro il limite di 30 pagine per documento. I documenti restano nella cartella originale e non vengono copiati nel repository.


## Ricerca giuridica online (versione 1.3.0)
Il modulo Ricerca giuridica può inviare quesiti al web search integrato nella OpenAI Responses API. È possibile limitare la ricerca a domini istituzionali (Normattiva, Gazzetta Ufficiale, Cassazione, Corte costituzionale, Giustizia amministrativa, EUR-Lex e CURIA) oppure utilizzare una ricerca web ampia. Le citazioni URL restituite dall'API sono mostrate come collegamenti cliccabili nella chat. La ricerca è subordinata alla disponibilità del modello, della chiave API e della fatturazione API. Il filtro istituzionale limita i domini, ma non garantisce copertura esaustiva né sostituisce banche dati professionali o la lettura del provvedimento integrale.


## Carta intestata e analisi fascicolo (1.4.1)
Le risposte dell'assistente possono essere esportate in formato Word compatibile (.doc) con intestazione conforme al modello ODT fornito dallo Studio: AVVOCATO, ANTONELLO INTROCASO, Patrocinante in Cassazione e riga separatrice; il piè di pagina riproduce la linea del modello. Il formato è modificabile in Word/LibreOffice e va controllato prima del deposito. Nella Cartella ATTI è disponibile la selezione di 2-4 documenti per analisi comparativa tramite assistente AI; i documenti vengono letti localmente e trasmessi all'API soltanto quando viene avviata l'analisi.


## Collegamento a Italgiure (1.4.2)
La sezione **Italgiure** apre la piattaforma ufficiale del Ministero della Giustizia e il sito di Cassa Forense. L'autenticazione avviene direttamente sul portale, con le credenziali personali abilitate; l'applicazione non raccoglie né conserva username o password e non automatizza l'accesso, le ricerche o i download. Per analizzare un provvedimento, scaricarlo dal portale in PDF o DOCX e salvarlo nella cartella locale collegata in **Cartella ATTI**. Da lì è possibile leggerlo, confrontarlo con altri documenti o aggiungerlo manualmente alla chat. I documenti vengono trasmessi all'API OpenAI soltanto quando l'utente avvia esplicitamente l'analisi.


## Finestra Italgiure integrata (1.4.3)
La sezione **Italgiure** apre il portale ufficiale in una finestra dedicata dell'applicazione Electron, con sessione browser persistente separata dal resto dell'app. L'utente effettua personalmente il login nel portale; le credenziali non sono lette, inviate all'assistente AI o salvate dall'app come password. I cookie/sessione sono gestiti dal browser incorporato. È disponibile anche l'apertura nel browser esterno. Non è stata implementata un'API di interrogazione automatica: non è stata individuata documentazione pubblica ufficiale che esponga un'interfaccia di questo tipo. Per analizzare i provvedimenti, scaricarli dal portale e inserirli nella cartella ATTI; l'invio all'API AI avviene solo su iniziativa esplicita dell'utente.


## Banca Dati di Merito (1.5.1)
La sezione **Banche dati** apre la Banca Dati di Merito del Ministero della Giustizia in una finestra Electron dedicata, con sessione persistente separata e accesso diretto alla ricerca dei provvedimenti. Login, consultazione e download restano manuali e sotto il controllo dell'utente. Non è stata verificata né implementata un'API pubblica di ricerca automatica: i provvedimenti si scaricano dal portale e si importano nella cartella ATTI. Restano applicabili le condizioni d'uso del portale.

## OCR dei PDF scannerizzati (1.5.1)
Quando il PDF non contiene testo estraibile, l'app prova l'OCR locale con Tesseract in lingua italiana e PDF.js. Il riconoscimento è limitato a 30 pagine per documento. Il modello italiano viene scaricato al primo utilizzo; per questo passaggio è necessaria una connessione internet. Il testo riconosciuto può contenere errori e deve essere confrontato con la scansione originale. I file non vengono caricati automaticamente su OpenAI: la trasmissione avviene solo quando l'utente seleziona il documento e avvia l'analisi AI.


## Analisi fascicolo e controllo qualità (1.6.0)
Nella sezione **Cartella ATTI** è possibile selezionare da 1 a 4 documenti e avviare **Analizza fascicolo selezionato**. L'assistente prepara una scheda, inventario, cronologia, matrice fatti/prove, incongruenze, lacune e questioni da approfondire, distinguendo fatti documentati e allegazioni. La funzione **Confronta documenti selezionati** resta disponibile separatamente. Dopo ogni risposta dell'assistente è disponibile **Controllo qualità giuridico-processuale**: esegue una revisione indipendente della bozza, classifica i rilievi come bloccanti, rilevanti o formali e, quando attivata, ricerca fonti istituzionali per le norme e i precedenti da verificare. La verifica automatica non certifica la correttezza né sostituisce il controllo dell'avvocato.


## App iPhone — PWA (sviluppo 1.7.0)
La nuova PWA è in `app/mobile`. Dopo configurazione Supabase, pubblicazione GitHub Pages e accesso con l'account Studio, può essere aggiunta alla schermata Home di iPhone da Safari tramite Condividi → Aggiungi alla schermata Home. La sincronizzazione condivisa riguarda fascicoli, atti, scadenze e modelli. L'archivio documentale usa il bucket privato `studio-documents`. Prima di usare dati reali occorre completare la configurazione, il collaudo di sincronizzazione e le verifiche di riservatezza/GDPR. Le funzioni locali Windows che dipendono da file e finestre Electron (ad esempio la cartella ATTI locale e le finestre integrate Italgiure/BDP) non sono equivalenti sul telefono; i portali sono aperti nel browser iOS.
