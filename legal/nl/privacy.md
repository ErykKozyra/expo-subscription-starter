> TEMPLATE, review before publishing

# Privacybeleid

Dit beleid legt uit welke persoonsgegevens {{appName}} en deze website verwerken, waarvoor, op welke rechtsgrond, hoe lang, en welke rechten je hebt.

## Verwerkingsverantwoordelijke

De verwerkingsverantwoordelijke volgens de Algemene verordening gegevensbescherming (AVG) is {{businessName}}, {{businessAddressInline}}. Voor elke vraag over je gegevens schrijf je naar {{businessEmail}}.
{{#if dataProtectionOfficer}}
Functionaris voor gegevensbescherming: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Onze vertegenwoordiger (art. 27 AVG): {{representative}}
{{/if}}

## In het kort

- Wat je in de app maakt, blijft op je apparaat{{#if auth}}, tenzij je inlogt en een cloudback-up maakt{{/if}}.
- Je kunt de app zonder account gebruiken.
- Er zijn geen advertenties. We gebruiken geen advertentie-ID's, volgen je niet via apps of websites van andere bedrijven en verkopen je gegevens niet.
{{#if privacySwitches}}
- In Instellingen, Privacy bepaal je wat de app mag versturen.
{{/if}}

## Gegevens op je apparaat

De inhoud die je maakt, wordt alleen op je apparaat opgeslagen en wij kunnen die niet zien. Back-ups die je exporteert, zijn bestanden die jij beheert. Ook je instellingen en eventuele herinneringen staan op je apparaat. iOS toont herinneringen zonder server.

## Aankopen

Je koopt abonnementen bij Apple via de App Store. Apple regelt betaling, facturering, opzegging en terugbetalingen volgens zijn eigen voorwaarden en privacybeleid. In de Europese Unie is Apple Distribution International Ltd. de verkoper. Je betaalgegevens krijgen wij nooit.

Om je abonnement te controleren en de app te ontgrendelen, gebruiken we RevenueCat (RevenueCat, Inc., VS). De app maakt bij het opstarten verbinding met RevenueCat, ook als je niets hebt gekocht. RevenueCat ontvangt:

- een willekeurige gebruikers-ID die de app op je apparaat maakt en bewaart{{#if auth}} (je account-ID in plaats daarvan, zodra je inlogt){{/if}}
- de aankoopgegevens die Apple voor deze app levert: producten, prijzen, data, proef- en verlengingsstatus
- de identificatie die iOS op je apparaat aan alle apps van dezelfde ontwikkelaar geeft (identifier for vendor)
- technische gegevens zoals je IP-adres, apparaattype, iOS- en appversie, taal en land
{{#if analytics}}
- de gehashte installatie-ID uit de gebruiksstatistieken, zolang die aan staan (zie hieronder)
{{/if}}

RevenueCat laat ons ook totalen zien: hoeveel mensen de app hebben gestart, in welke landen en wat er is gekocht.

**Rechtsgrond:** uitvoering van de overeenkomst met jou (art. 6 lid 1 sub b AVG). Zonder deze gegevens kunnen we je het betaalde abonnement niet leveren. Voor de totalen is het ons gerechtvaardigd belang om te weten hoe de app verkoopt (art. 6 lid 1 sub f AVG). RevenueCat verwerkt de gegevens namens ons als verwerker (art. 28 AVG).
**Bewaartermijn:** zolang je de app gebruikt. Je gegevens bij RevenueCat verwijderen we op verzoek, tenzij de wet ons verplicht ze te bewaren.

{{#if analytics}}
## Gebruiksstatistieken

Om te weten welke delen van de app worden gebruikt en waar gebruikers vastlopen, stuurt de app gebruiksstatistieken naar TelemetryDeck (TelemetryDeck GmbH, Duitsland; hosting in de EU).

- **Wat wordt verstuurd:** gebeurtenissen zoals 'scherm geopend' of 'aankoop voltooid' met vaste waarden en getallen, het tijdstip, een willekeurige sessie-ID, en de taal van de app en je regio-instelling. Nooit je inhoud, je naam, je e-mailadres of een advertentie-ID.
- **Installatie-ID:** een willekeurige ID die de app op je apparaat maakt en bewaart. De app hasht die vóór het versturen en TelemetryDeck hasht hem opnieuw met een eigen geheime waarde. Volgens TelemetryDeck kan het je niet identificeren aan de hand van de gegevens die het bewaart.
- **Koppeling met aankopen:** RevenueCat ontvangt ook de gehashte installatie-ID, zodat we zien welke stappen in de app tot een aankoop leiden.
- Bij elke verzending bereikt je IP-adres de server van TelemetryDeck, zoals bij elke internetverbinding.

{{#if optIn}}
**Rechtsgrond:** je toestemming (art. 6 lid 1 sub a AVG). Ook voor het opslaan van de installatie-ID op je apparaat is je toestemming nodig (art. 5 lid 3 van Richtlijn 2002/58/EG en de nationale wetten die daarop gebaseerd zijn). De app maakt geen installatie-ID en verstuurt niets voordat je op het eerste scherm akkoord gaat. Je kunt je toestemming altijd intrekken in Instellingen, Privacy. Dat doet niets af aan de rechtmatigheid van wat eerder is verstuurd.
{{/if}}
{{#if !optIn}}
**Rechtsgrond:** ons gerechtvaardigd belang om de app, de introductie en het abonnementsaanbod te verbeteren (art. 6 lid 1 sub f AVG). {{#if optOut}}Gebruiksstatistieken staan aan totdat je ze uitzet in Instellingen, Privacy.{{/if}}{{#if consentNone}}Deze versie van de app heeft geen schakelaar voor gebruiksstatistieken.{{/if}}
{{/if}}
{{#if !consentNone}}
Zet je gebruiksstatistieken uit, dan worden nog niet verstuurde gegevens van je apparaat gewist en wordt de installatie-ID bij RevenueCat verwijderd.
{{/if}}
**Bewaartermijn:** TelemetryDeck bewaart de statistieken in een vorm die volgens TelemetryDeck niet meer aan jou te koppelen is. Wij gebruiken ze zolang we de app aanbieden.

{{/if}}
{{#if crashReports}}
## Crashrapporten

Als de app crasht of op een fout stuit, stuurt hij een crashrapport naar Sentry (Functional Software, Inc., VS). We bewaren de rapporten in de EU-dataregio van Sentry (Frankfurt, Duitsland).

- **Wat wordt verstuurd:** de fout en de plek in de code waar die optrad, de versie en taal van de app, het apparaatmodel, de iOS-versie, technische details zoals vrij geheugen, en de schermen die vlak voor de fout open waren. Tekst die uit je inhoud kan komen, wordt vóór het versturen verwijderd. Geen schermafbeeldingen, geen account-ID, geen e-mailadres.
- Sentry ontvangt bij elk rapport je IP-adres. We hebben Sentry zo ingesteld dat het dat niet bewaart.

{{#if optIn}}
**Rechtsgrond:** je toestemming (art. 6 lid 1 sub a AVG; voor het opslaan en uitlezen van gegevens op je apparaat ook art. 5 lid 3 van Richtlijn 2002/58/EG). De app verstuurt geen crashrapporten voordat je op het eerste scherm akkoord gaat. Je kunt je toestemming altijd intrekken in Instellingen, Privacy. Dat doet niets af aan de rechtmatigheid van wat eerder is verstuurd.
{{/if}}
{{#if !optIn}}
**Rechtsgrond:** ons gerechtvaardigd belang om fouten te vinden en op te lossen (art. 6 lid 1 sub f AVG). {{#if optOut}}Crashrapporten staan aan totdat je ze uitzet in Instellingen, Privacy.{{/if}}{{#if consentNone}}Deze versie van de app heeft geen schakelaar voor crashrapporten.{{/if}}
{{/if}}
Sentry verwerkt de rapporten namens ons als verwerker (art. 28 AVG).
**Bewaartermijn:** Sentry verwijdert crashrapporten uiterlijk na 90 dagen.

{{/if}}
{{#if updates}}
## App-updates

Bij het starten vraagt de app aan de updateserver van Expo (650 Industries, Inc., VS) of er een nieuwere versie van de appcode is. Het verzoek bevat een willekeurige ID die op je apparaat is opgeslagen (zodat een update eerst een deel van de apparaten kan bereiken), het platform en de appversie. Expo ziet je IP-adres.

**Rechtsgrond:** ons gerechtvaardigd belang om oplossingen snel en veilig te leveren (art. 6 lid 1 sub f AVG). We gebruiken deze gegevens nergens anders voor en bewaren ze niet zelf.

{{/if}}
{{#if auth}}
## Account en cloudback-up

Een account is vrijwillig. Als je inlogt, gebruiken we Supabase (Supabase, Inc., VS; ons project slaat de gegevens op in de EU) voor het account en je cloudback-ups.

- **Wat we bewaren:** je e-mailadres, je naam als je inlogt met Apple en die deelt, een gebruikers-ID, de taal van de app en je 5 meest recente cloudback-ups. Een cloudback-up bevat de inhoud van de app. Met Inloggen met Apple kun je een privé doorstuuradres delen in plaats van je echte e-mailadres.
- We sturen inlogcodes naar je e-mailadres. Supabase ziet je IP-adres als de app verbinding maakt.

**Rechtsgrond:** uitvoering van de overeenkomst met jou (art. 6 lid 1 sub b AVG): je hebt om een account en cloudback-ups gevraagd. Supabase verwerkt de gegevens namens ons als verwerker (art. 28 AVG).
**Bewaartermijn:** totdat je je account verwijdert. Daarbij worden je account, je profiel{{#if remotePush}}, je pushtokens{{/if}} en alle cloudback-ups verwijderd. Zo doe je dat: [Je account verwijderen]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Pushmeldingen

Alleen als je pushmeldingen aanzet in Instellingen, Account en ze in iOS toestaat. De app krijgt dan een pushtoken van Expo (650 Industries, Inc., VS), dat werkt met de pushdienst van Apple, en bewaart het met je gebruikers-ID en de taal van de app in ons Supabase-project. We versturen meldingen via Expo, dat ze doorgeeft aan Apple.

**Rechtsgrond:** je toestemming (art. 6 lid 1 sub a AVG). Je kunt die altijd intrekken door pushmeldingen uit te zetten in Instellingen, Account.
**Bewaartermijn:** we verwijderen het token als je pushmeldingen uitzet, uitlogt of je account verwijdert, of als de pushdienst meldt dat het niet meer geldig is.

{{/if}}
## E-mails aan ons

Als je ons schrijft, gebruiken we je e-mailadres en je bericht om je te antwoorden. Als je vanuit de app schrijft, vult de app de appversie, je apparaatmodel, je iOS-versie en je taal in. Je ziet dit voordat je de mail verstuurt en je kunt het verwijderen.

**Rechtsgrond:** uitvoering van de overeenkomst (art. 6 lid 1 sub b AVG) bij vragen over je aankoop{{#if auth}} of account{{/if}}, anders ons gerechtvaardigd belang om je te antwoorden (art. 6 lid 1 sub f AVG).
**Bewaartermijn:** totdat je vraag is afgehandeld en er geen vervolgvragen meer te verwachten zijn.

## Deze website

Deze pagina's plaatsen geen cookies en bevatten geen analysetools. Om de pagina's te leveren, verwerkt onze hostingpartij je IP-adres in de serverlogs{{#if websiteHost}} (hosting: {{websiteHost}}){{/if}}. Rechtsgrond: ons gerechtvaardigd belang bij een veilige website (art. 6 lid 1 sub f AVG).

## Ontvangers en doorgifte buiten de EU

- Apple Distribution International Ltd. (Ierland) voor aankopen, als zelfstandige verwerkingsverantwoordelijke. Apple geeft gegevens door aan Apple Inc. in de VS op basis van de EU-modelcontractbepalingen.
- RevenueCat, Inc. (VS): doorgifte op basis van de EU-modelcontractbepalingen.
{{#if analytics}}
- TelemetryDeck GmbH (Duitsland): geen doorgifte buiten de EU.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, VS): opslag in de EU. Sentry is gecertificeerd onder het EU-VS-gegevensprivacykader (Data Privacy Framework, adequaatheidsbesluit van de Europese Commissie) en gebruikt daarnaast de EU-modelcontractbepalingen.
{{/if}}
{{#if auth}}
- Supabase, Inc. (VS): opslag in de EU, doorgifte op basis van de EU-modelcontractbepalingen.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, VS): gecertificeerd onder het EU-VS-gegevensprivacykader (Data Privacy Framework).
{{/if}}
- Onze hostingpartij en onze e-mailprovider: als zij gegevens buiten de EU verwerken, doen ze dat op basis van een adequaatheidsbesluit van de Europese Commissie of de EU-modelcontractbepalingen.

Een kopie van de modelcontractbepalingen kun je opvragen via {{businessEmail}}.

## Je rechten

Je hebt het recht om:

- je gegevens in te zien en een kopie te krijgen (art. 15 AVG)
- onjuiste gegevens te laten corrigeren (art. 16 AVG)
- je gegevens te laten wissen (art. 17 AVG)
- de verwerking te laten beperken (art. 18 AVG)
- je gegevens te krijgen in een gangbaar, machineleesbaar formaat (art. 20 AVG)
- een toestemming altijd in te trekken, met werking voor de toekomst (art. 7 lid 3 AVG)
- een klacht in te dienen bij een toezichthoudende autoriteit, vooral in het EU-land waar je woont of werkt of waar de inbreuk plaatsvond (art. 77 AVG); in Nederland de Autoriteit Persoonsgegevens. [Lijst van EU-toezichthouders](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Recht van bezwaar (art. 21 AVG):** als we je gegevens verwerken op basis van ons gerechtvaardigd belang, kun je daar altijd bezwaar tegen maken om redenen die met je specifieke situatie te maken hebben. {{#if privacySwitches}}Voor gebruiksstatistieken en crashrapporten doen de schakelaars in Instellingen, Privacy dat meteen. {{/if}}Om bezwaar te maken, schrijf je naar {{businessEmail}}.

De meeste gegevens die hier staan, zijn niet gekoppeld aan je naam of e-mailadres. Om je gegevens te vinden, kunnen we je om details vragen, zoals de datum van een aankoop. We antwoorden binnen een maand.

## Moet je gegevens verstrekken?

Nee. Om de app te gebruiken, hoef je ons geen persoonsgegevens te geven. Zonder de aankoopgegevens kunnen we echter geen abonnement leveren{{#if auth}}, en zonder e-mailadres of Inloggen met Apple kun je geen account maken{{/if}}. We nemen geen besluiten die uitsluitend gebaseerd zijn op geautomatiseerde verwerking, waaronder profilering, en die rechtsgevolgen voor je hebben of je in aanmerkelijke mate treffen (art. 22 AVG).

## Kinderen

De app is niet gericht op kinderen. De app vraagt niemand naar de geboortedatum.

In sommige regio's, bijvoorbeeld in Texas en Californië, moeten we van de wet de leeftijdsgroep controleren van degene die de app gebruikt. Alleen daar vraagt de app de leeftijdsgroep op bij de iPhone. De iPhone geeft alleen de groep door die bij het Apple Account hoort, bijvoorbeeld ‘jonger dan 13’, en nooit de geboortedatum. In sommige landen vraagt de iPhone je eerst of de leeftijdsgroep gedeeld mag worden. De app gebruikt die alleen om aan deze wetten te voldoen, slaat die niet op en stuurt die niet naar ons.

{{#if privacySwitches}}
Geeft de iPhone aan dat deze persoon jonger is dan 13, dan vraagt de app niet naar gebruiksstatistieken en crashrapporten en verstuurt de app die ook niet. De app opent het abonnementsaanbod ook niet uit zichzelf en vraagt niet om een beoordeling. De in dit beleid genoemde bedrijven krijgen dan alleen de andere gegevens die hierboven beschreven staan. Verder verzamelen we niet bewust gegevens over kinderen jonger dan 13.
{{/if}}
{{#if !privacySwitches}}
Geeft de iPhone aan dat deze persoon jonger is dan 13, dan opent de app het aanbod van {{appName}} Pro niet uit zichzelf en vraagt de app niet om een beoordeling. De in dit beleid genoemde bedrijven krijgen dan alleen wat hierboven beschreven staat. Verder verzamelen we niet bewust gegevens over kinderen jonger dan 13.
{{/if}}

## Gebruikers buiten de EU

Woon je in het Verenigd Koninkrijk, dan geeft de UK GDPR je dezelfde rechten en kun je ook een klacht indienen bij de Britse toezichthouder. Waar je ook woont, je kunt de rechten hierboven uitoefenen door te schrijven naar {{businessEmail}}.

## Wijzigingen

We passen dit beleid aan als de app, onze dienstverleners of de wet veranderen. De actuele versie staat altijd op deze pagina.
