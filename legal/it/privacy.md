> TEMPLATE, review before publishing

# Informativa sulla privacy

Questa informativa spiega quali dati personali trattano {{appName}} e questo sito, per quali finalità, su quale base giuridica, per quanto tempo e quali diritti hai.

## Titolare del trattamento

Il titolare del trattamento ai sensi del Regolamento generale sulla protezione dei dati (GDPR) è {{businessName}}, {{businessAddressInline}}. Per qualsiasi domanda sui tuoi dati, scrivi a {{businessEmail}}.
{{#if dataProtectionOfficer}}
Responsabile della protezione dei dati: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Il nostro rappresentante (art. 27 GDPR): {{representative}}
{{/if}}

## In breve

- Ciò che crei nell'app resta sul tuo dispositivo{{#if auth}}, a meno che tu non acceda e faccia un backup nel cloud{{/if}}.
- Puoi usare l'app senza account.
- Non ci sono pubblicità. Non usiamo identificatori pubblicitari, non ti tracciamo attraverso app o siti web di altre aziende e non vendiamo i tuoi dati.
{{#if privacySwitches}}
- In Impostazioni, Privacy decidi cosa può inviare l'app.
{{/if}}

## Dati sul tuo dispositivo

I contenuti che crei sono salvati solo sul tuo dispositivo e non possiamo vederli. I backup che esporti sono file sotto il tuo controllo. Anche le tue impostazioni e gli eventuali promemoria restano sul tuo dispositivo. iOS mostra i promemoria senza alcun server.

## Acquisti

Acquisti gli abbonamenti da Apple tramite l'App Store. Apple gestisce pagamento, fatturazione, disdetta e rimborsi secondo i propri termini e la propria informativa sulla privacy. Nell'Unione europea il venditore è Apple Distribution International Ltd. Non riceviamo mai i tuoi dati di pagamento.

Per verificare il tuo abbonamento e sbloccare l'app usiamo RevenueCat (RevenueCat, Inc., USA). L'app si collega a RevenueCat all'avvio, anche se non hai acquistato nulla. RevenueCat riceve:

- un ID utente casuale che l'app crea e salva sul tuo dispositivo{{#if auth}} (il tuo ID account al suo posto, dopo l'accesso){{/if}}
- i dati di acquisto che Apple fornisce per questa app: prodotti, prezzi, date, stato della prova e del rinnovo
- l'identificativo che iOS assegna a tutte le app di uno stesso sviluppatore sul tuo dispositivo (identifier for vendor)
- dati tecnici come indirizzo IP, tipo di dispositivo, versioni di iOS e dell'app, lingua e paese
{{#if analytics}}
- l'ID di installazione sottoposto a hash delle statistiche di utilizzo, finché sono attive (vedi sotto)
{{/if}}

RevenueCat ci mostra anche dei totali: quante persone hanno avviato l'app, in quali paesi e che cosa è stato acquistato.

**Base giuridica:** esecuzione del contratto con te (art. 6, par. 1, lett. b) GDPR). Senza questi dati non possiamo fornirti l'abbonamento che hai pagato. Per i totali è il nostro legittimo interesse a sapere come vende l'app (art. 6, par. 1, lett. f) GDPR). RevenueCat tratta i dati per nostro conto come responsabile del trattamento (art. 28 GDPR).
**Periodo di conservazione:** finché usi l'app. Cancelliamo il tuo record presso RevenueCat su richiesta, salvo obblighi di legge di conservarlo.

{{#if analytics}}
## Statistiche di utilizzo

Per capire quali parti dell'app vengono usate e dove gli utenti si bloccano, l'app invia statistiche di utilizzo a TelemetryDeck (TelemetryDeck GmbH, Germania; hosting nell'UE).

- **Cosa viene inviato:** eventi come «schermata aperta» o «acquisto completato» con valori fissi e numeri, l'ora, un ID di sessione casuale, la lingua dell'app e l'impostazione della regione. Mai i tuoi contenuti, il tuo nome, la tua email o un identificatore pubblicitario.
- **ID di installazione:** un ID casuale che l'app crea e salva sul tuo dispositivo. L'app lo sottopone a hash prima dell'invio e TelemetryDeck lo sottopone di nuovo a hash con un proprio valore segreto. Secondo TelemetryDeck, i dati che conserva non permettono di identificarti.
- **Collegamento con gli acquisti:** anche RevenueCat riceve l'ID di installazione sottoposto a hash, così possiamo vedere quali passaggi nell'app portano a un acquisto.
- A ogni invio il tuo indirizzo IP raggiunge il server di TelemetryDeck, come in qualsiasi connessione a internet.

{{#if optIn}}
**Base giuridica:** il tuo consenso (art. 6, par. 1, lett. a) GDPR). Anche la memorizzazione dell'ID di installazione sul tuo dispositivo richiede il tuo consenso (art. 5, par. 3, della direttiva 2002/58/CE e leggi nazionali di recepimento). L'app non crea alcun ID di installazione e non invia nulla finché non accetti nella prima schermata. Puoi revocare il consenso in qualsiasi momento in Impostazioni, Privacy, senza pregiudicare la liceità di quanto inviato prima.
{{/if}}
{{#if !optIn}}
**Base giuridica:** il nostro legittimo interesse a migliorare l'app, la sua introduzione e la sua offerta di abbonamento (art. 6, par. 1, lett. f) GDPR). {{#if optOut}}Le statistiche di utilizzo restano attive finché non le disattivi in Impostazioni, Privacy.{{/if}}{{#if consentNone}}Questa versione dell'app non ha un interruttore per le statistiche di utilizzo.{{/if}}
{{/if}}
{{#if !consentNone}}
Quando disattivi le statistiche di utilizzo, i dati non ancora inviati vengono cancellati dal tuo dispositivo e l'ID di installazione viene rimosso da RevenueCat.
{{/if}}
**Periodo di conservazione:** TelemetryDeck conserva le statistiche in una forma che, secondo quanto dichiara, non può più essere collegata a te. Le usiamo finché offriamo l'app.

{{/if}}
{{#if crashReports}}
## Segnalazioni di arresto anomalo

Quando l'app si blocca o incontra un errore, invia una segnalazione a Sentry (Functional Software, Inc., USA). Conserviamo le segnalazioni nella regione dati UE di Sentry (Francoforte, Germania).

- **Cosa viene inviato:** l'errore e il punto del codice in cui si è verificato, versione e lingua dell'app, modello del dispositivo, versione di iOS, dettagli tecnici come la memoria libera e le schermate aperte subito prima dell'errore. Il testo che potrebbe provenire dai tuoi contenuti viene rimosso prima dell'invio. Nessuno screenshot, nessun ID account, nessuna email.
- Sentry riceve il tuo indirizzo IP con ogni segnalazione. Abbiamo impostato Sentry in modo che non lo conservi.

{{#if optIn}}
**Base giuridica:** il tuo consenso (art. 6, par. 1, lett. a) GDPR; per la memorizzazione e la lettura di dati sul tuo dispositivo anche art. 5, par. 3, della direttiva 2002/58/CE). L'app non invia segnalazioni finché non accetti nella prima schermata. Puoi revocare il consenso in qualsiasi momento in Impostazioni, Privacy, senza pregiudicare la liceità di quanto inviato prima.
{{/if}}
{{#if !optIn}}
**Base giuridica:** il nostro legittimo interesse a trovare e correggere gli errori (art. 6, par. 1, lett. f) GDPR). {{#if optOut}}Le segnalazioni restano attive finché non le disattivi in Impostazioni, Privacy.{{/if}}{{#if consentNone}}Questa versione dell'app non ha un interruttore per le segnalazioni di arresto anomalo.{{/if}}
{{/if}}
Sentry tratta le segnalazioni per nostro conto come responsabile del trattamento (art. 28 GDPR).
**Periodo di conservazione:** Sentry cancella le segnalazioni al più tardi dopo 90 giorni.

{{/if}}
{{#if updates}}
## Aggiornamenti dell'app

All'avvio, l'app chiede al server di aggiornamento di Expo (650 Industries, Inc., USA) se è disponibile una versione più recente del suo codice. La richiesta contiene un ID casuale salvato sul tuo dispositivo (permette di distribuire un aggiornamento prima a una parte dei dispositivi), la piattaforma e la versione dell'app. Expo vede il tuo indirizzo IP.

**Base giuridica:** il nostro legittimo interesse a distribuire le correzioni in modo rapido e sicuro (art. 6, par. 1, lett. f) GDPR). Non usiamo questi dati per altro e non li conserviamo noi.

{{/if}}
{{#if auth}}
## Account e backup nel cloud

L'account è facoltativo. Se accedi, usiamo Supabase (Supabase, Inc., USA; il nostro progetto conserva i dati nell'UE) per l'account e i tuoi backup nel cloud.

- **Cosa conserviamo:** il tuo indirizzo email, il tuo nome se accedi con Apple e lo condividi, un ID utente, la lingua dell'app e i tuoi 5 backup nel cloud più recenti. Un backup contiene i contenuti dell'app. Con «Accedi con Apple» puoi condividere un indirizzo di inoltro privato al posto della tua email reale.
- Inviamo i codici di accesso al tuo indirizzo email. Supabase vede il tuo indirizzo IP quando l'app si collega.

**Base giuridica:** esecuzione del contratto con te (art. 6, par. 1, lett. b) GDPR): hai chiesto un account e i backup nel cloud. Supabase tratta i dati per nostro conto come responsabile del trattamento (art. 28 GDPR).
**Periodo di conservazione:** finché non elimini il tuo account. L'eliminazione cancella il tuo account, il tuo profilo{{#if remotePush}}, i tuoi token push{{/if}} e tutti i backup nel cloud. Come fare: [Elimina il tuo account]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Notifiche push

Solo se attivi le notifiche push in Impostazioni, Account e le consenti in iOS. L'app riceve allora un token push da Expo (650 Industries, Inc., USA), che funziona con il servizio push di Apple, e lo salva con il tuo ID utente e la lingua dell'app nel nostro progetto Supabase. Inviamo le notifiche tramite Expo, che le passa ad Apple.

**Base giuridica:** il tuo consenso (art. 6, par. 1, lett. a) GDPR). Puoi revocarlo in qualsiasi momento disattivando le notifiche push in Impostazioni, Account.
**Periodo di conservazione:** cancelliamo il token quando disattivi le notifiche push, esci o elimini il tuo account, oppure quando il servizio push segnala che non è più valido.

{{/if}}
## Email che ci invii

Quando ci scrivi, usiamo il tuo indirizzo email e il tuo messaggio per risponderti. Quando scrivi dall'app, l'app inserisce la propria versione, il modello del tuo dispositivo, la tua versione di iOS e la tua lingua. Li vedi prima dell'invio e puoi cancellarli.

**Base giuridica:** esecuzione del contratto (art. 6, par. 1, lett. b) GDPR) per domande sul tuo acquisto{{#if auth}} o sul tuo account{{/if}}, altrimenti il nostro legittimo interesse a risponderti (art. 6, par. 1, lett. f) GDPR).
**Periodo di conservazione:** finché la tua richiesta è risolta e non sono attese altre domande.

## Questo sito

Queste pagine non usano cookie né strumenti di analisi. Per servire le pagine, il nostro fornitore di hosting tratta il tuo indirizzo IP nei log del server{{#if websiteHost}} (hosting: {{websiteHost}}){{/if}}. Base giuridica: il nostro legittimo interesse a un sito sicuro (art. 6, par. 1, lett. f) GDPR).

## Destinatari e trasferimenti fuori dall'UE

- Apple Distribution International Ltd. (Irlanda) per gli acquisti, come titolare autonomo. Apple trasferisce dati ad Apple Inc. negli USA sulla base delle clausole contrattuali tipo dell'UE.
- RevenueCat, Inc. (USA): trasferimenti sulla base delle clausole contrattuali tipo dell'UE.
{{#if analytics}}
- TelemetryDeck GmbH (Germania): nessun trasferimento fuori dall'UE.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, USA): dati conservati nell'UE. Sentry è certificata nell'ambito del quadro UE-USA per la protezione dei dati personali (Data Privacy Framework, decisione di adeguatezza della Commissione europea) e usa anche le clausole contrattuali tipo dell'UE.
{{/if}}
{{#if auth}}
- Supabase, Inc. (USA): dati conservati nell'UE, trasferimenti sulla base delle clausole contrattuali tipo dell'UE.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, USA): certificata nell'ambito del quadro UE-USA per la protezione dei dati personali (Data Privacy Framework).
{{/if}}
- Il nostro fornitore di hosting e il nostro fornitore di posta elettronica: se trattano dati fuori dall'UE, lo fanno sulla base di una decisione di adeguatezza della Commissione europea o delle clausole contrattuali tipo dell'UE.

Puoi chiederci una copia delle clausole contrattuali tipo scrivendo a {{businessEmail}}.

## I tuoi diritti

Hai il diritto di:

- accedere ai tuoi dati e riceverne una copia (art. 15 GDPR)
- far rettificare i dati inesatti (art. 16 GDPR)
- far cancellare i tuoi dati (art. 17 GDPR)
- limitare il trattamento (art. 18 GDPR)
- ricevere i tuoi dati in un formato strutturato, di uso comune e leggibile da dispositivo automatico (art. 20 GDPR)
- revocare un consenso in qualsiasi momento, con effetto per il futuro (art. 7, par. 3, GDPR)
- proporre reclamo a un'autorità di controllo, in particolare nel paese UE in cui vivi o lavori o in cui è avvenuta la violazione (art. 77 GDPR); in Italia, il Garante per la protezione dei dati personali. [Elenco delle autorità dell'UE](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Diritto di opposizione (art. 21 GDPR):** quando trattiamo i tuoi dati sulla base del nostro legittimo interesse, puoi opporti in qualsiasi momento per motivi connessi alla tua situazione particolare. {{#if privacySwitches}}Per le statistiche di utilizzo e le segnalazioni di arresto anomalo, gli interruttori in Impostazioni, Privacy lo fanno subito. {{/if}}Per opporti, scrivi a {{businessEmail}}.

La maggior parte dei dati descritti qui non è collegata al tuo nome o alla tua email. Per trovare i tuoi dati potremmo chiederti dettagli, come la data di un acquisto. Rispondiamo entro un mese.

## Devi fornire dati?

No. Per usare l'app non devi fornirci alcun dato personale. Senza i dati di acquisto, però, non possiamo fornire un abbonamento{{#if auth}}, e senza un indirizzo email o «Accedi con Apple» non puoi creare un account{{/if}}. Non prendiamo decisioni basate unicamente su un trattamento automatizzato, compresa la profilazione, che producano effetti giuridici che ti riguardano o che incidano in modo analogo significativamente sulla tua persona (art. 22 GDPR).

## Minori

L'app non è rivolta ai minori. Non chiede la data di nascita a nessuno.

In alcuni luoghi, per esempio in Texas e in California, la legge ci impone di verificare la fascia d'età di chi usa l'app. Solo lì l'app la chiede all'iPhone. L'iPhone comunica soltanto la fascia d'età legata all'Apple Account, per esempio “meno di 13 anni”, e mai la data di nascita. In alcuni Paesi ti chiede prima se può condividere la fascia d'età. L'app la usa solo per rispettare queste leggi, non la salva e non ce la invia.

{{#if privacySwitches}}
Se l'iPhone indica che questa persona ha meno di 13 anni, l'app non chiede nulla su statistiche di utilizzo e rapporti sugli arresti anomali e non li invia. Inoltre non apre da sola l'offerta di abbonamento e non chiede una valutazione. In questo caso le aziende indicate in questa informativa ricevono solo gli altri dati descritti sopra. Oltre a questo, non raccogliamo consapevolmente dati di minori di 13 anni.
{{/if}}
{{#if !privacySwitches}}
Se l'iPhone indica che questa persona ha meno di 13 anni, l'app non apre da sola l'offerta di {{appName}} Pro e non chiede una valutazione. In questo caso le aziende indicate in questa informativa ricevono solo ciò che è descritto sopra. Oltre a questo, non raccogliamo consapevolmente dati di minori di 13 anni.
{{/if}}

## Utenti fuori dall'UE

Se vivi nel Regno Unito, lo UK GDPR ti dà gli stessi diritti e puoi anche presentare reclamo all'autorità britannica per la protezione dei dati. Ovunque tu viva, puoi esercitare i diritti sopra indicati scrivendo a {{businessEmail}}.

## Modifiche

Aggiorniamo questa informativa quando cambiano l'app, i nostri fornitori o la legge. La versione in vigore è sempre su questa pagina.
