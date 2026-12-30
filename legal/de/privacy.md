> TEMPLATE, review before publishing

# Datenschutzerklärung

Hier erfährst du, welche personenbezogenen Daten {{appName}} und diese Website verarbeiten, wozu, auf welcher Rechtsgrundlage, wie lange, und welche Rechte du hast.

## Verantwortlicher

Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist {{businessName}}, {{businessAddressInline}}. Bei Fragen zu deinen Daten schreibe an {{businessEmail}}.
{{#if dataProtectionOfficer}}
Datenschutzbeauftragter: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Unser Vertreter (Art. 27 DSGVO): {{representative}}
{{/if}}

## Kurz gesagt

- Was du in der App erstellst, bleibt auf deinem Gerät{{#if auth}}, außer du meldest dich an und legst eine Cloud-Sicherung an{{/if}}.
- Du kannst die App ohne Konto nutzen.
- Es gibt keine Werbung. Wir nutzen keine Werbe-IDs, verfolgen dich nicht über Apps oder Websites anderer Unternehmen hinweg und verkaufen deine Daten nicht.
{{#if privacySwitches}}
- Unter Einstellungen, Datenschutz entscheidest du, was die App senden darf.
{{/if}}

## Daten auf deinem Gerät

Die Inhalte, die du erstellst, werden nur auf deinem Gerät gespeichert, und wir können sie nicht sehen. Sicherungen, die du exportierst, sind Dateien unter deiner Kontrolle. Auch deine Einstellungen und etwaige Erinnerungen liegen auf deinem Gerät. iOS zeigt Erinnerungen ohne Server an.

## Käufe

Abos kaufst du bei Apple über den App Store. Apple übernimmt Zahlung, Abrechnung, Kündigung und Erstattungen nach eigenen Bedingungen und eigener Datenschutzerklärung. In der Europäischen Union ist Apple Distribution International Ltd. der Verkäufer. Deine Zahlungsdaten erhalten wir nie.

Um dein Abo zu prüfen und die App freizuschalten, nutzen wir RevenueCat (RevenueCat, Inc., USA). Die App verbindet sich beim Start mit RevenueCat, auch wenn du nichts gekauft hast. RevenueCat erhält:

- eine zufällige App-Nutzer-ID, die die App auf deinem Gerät erzeugt und speichert{{#if auth}} (nach der Anmeldung stattdessen deine Konto-ID){{/if}}
- die Kaufdaten, die Apple für diese App bereitstellt: Produkte, Preise, Daten, Test- und Verlängerungsstatus
- die Kennung, die iOS auf deinem Gerät allen Apps desselben Entwicklers gibt (Identifier for Vendor)
- technische Daten wie deine IP-Adresse, Gerätetyp, iOS- und App-Version, Sprache und Land
{{#if analytics}}
- die gehashte Installations-ID aus der Nutzungsstatistik, solange diese eingeschaltet ist (siehe unten)
{{/if}}

RevenueCat zeigt uns außerdem Summen: wie viele Menschen die App gestartet haben, in welchen Ländern und was gekauft wurde.

**Rechtsgrundlage:** Erfüllung des Vertrags mit dir (Art. 6 Abs. 1 lit. b DSGVO). Ohne diese Daten können wir dir das bezahlte Abo nicht bereitstellen. Bei den Summen ist es unser berechtigtes Interesse, zu wissen, wie sich die App verkauft (Art. 6 Abs. 1 lit. f DSGVO). RevenueCat verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO).
**Speicherdauer:** solange du die App nutzt. Deinen Datensatz bei RevenueCat löschen wir auf Anfrage, soweit keine gesetzliche Pflicht zur Aufbewahrung besteht.

{{#if analytics}}
## Nutzungsstatistik

Um zu verstehen, welche Teile der App genutzt werden und wo es hakt, sendet die App eine Nutzungsstatistik an TelemetryDeck (TelemetryDeck GmbH, Deutschland; Hosting in der EU).

- **Was gesendet wird:** Ereignisse wie „Bildschirm geöffnet“ oder „Kauf abgeschlossen“ mit festen Werten und Zahlen, die Uhrzeit, eine zufällige Sitzungs-ID sowie deine App-Sprache und Regionseinstellung. Nie deine Inhalte, dein Name, deine E-Mail-Adresse oder eine Werbe-ID.
- **Installations-ID:** eine zufällige ID, die die App auf deinem Gerät erzeugt und speichert. Die App hasht sie vor dem Senden, TelemetryDeck hasht sie erneut mit einem eigenen geheimen Wert. Nach Angaben von TelemetryDeck kann es dich anhand der gespeicherten Daten nicht identifizieren.
- **Verknüpfung mit Käufen:** RevenueCat erhält ebenfalls die gehashte Installations-ID, damit wir sehen, welche Schritte in der App zu einem Kauf führen.
- Bei jeder Übertragung erreicht deine IP-Adresse den Server von TelemetryDeck, wie bei jeder Internetverbindung.

{{#if optIn}}
**Rechtsgrundlage:** deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Auch das Speichern der Installations-ID auf deinem Gerät setzt deine Einwilligung voraus (§ 25 Abs. 1 TDDDG). Die App erzeugt keine Installations-ID und sendet nichts, bevor du auf dem ersten Bildschirm zustimmst. Du kannst die Einwilligung jederzeit unter Einstellungen, Datenschutz widerrufen. Die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt davon unberührt.
{{/if}}
{{#if !optIn}}
**Rechtsgrundlage:** unser berechtigtes Interesse, die App, ihr Onboarding und ihr Abo-Angebot zu verbessern (Art. 6 Abs. 1 lit. f DSGVO). {{#if optOut}}Die Nutzungsstatistik ist eingeschaltet, bis du sie unter Einstellungen, Datenschutz ausschaltest.{{/if}}{{#if consentNone}}Diese Version der App hat keinen Schalter für die Nutzungsstatistik.{{/if}}
{{/if}}
{{#if !consentNone}}
Schaltest du die Nutzungsstatistik aus, werden noch nicht gesendete Daten von deinem Gerät gelöscht und die Installations-ID bei RevenueCat entfernt.
{{/if}}
**Speicherdauer:** TelemetryDeck speichert die Statistik in einer Form, die nach eigenen Angaben nicht mehr mit dir verknüpft werden kann. Wir nutzen sie, solange wir die App anbieten.

{{/if}}
{{#if crashReports}}
## Absturzberichte

Wenn die App abstürzt oder auf einen Fehler stößt, sendet sie einen Absturzbericht an Sentry (Functional Software, Inc., USA). Wir speichern die Berichte in der EU-Datenregion von Sentry (Frankfurt, Deutschland).

- **Was gesendet wird:** der Fehler und die Stelle im Code, App-Version und Sprache, Gerätemodell, iOS-Version, technische Angaben wie freier Speicher und die zuletzt geöffneten Bildschirme. Text, der aus deinen Inhalten stammen könnte, wird vor dem Senden entfernt. Keine Bildschirmfotos, keine Konto-ID, keine E-Mail-Adresse.
- Sentry erhält mit jedem Bericht deine IP-Adresse. Wir haben Sentry so eingestellt, dass sie nicht gespeichert wird.

{{#if optIn}}
**Rechtsgrundlage:** deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO; für das Speichern und Auslesen von Daten auf deinem Gerät auch § 25 Abs. 1 TDDDG). Die App sendet keine Absturzberichte, bevor du auf dem ersten Bildschirm zustimmst. Du kannst die Einwilligung jederzeit unter Einstellungen, Datenschutz widerrufen. Die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt davon unberührt.
{{/if}}
{{#if !optIn}}
**Rechtsgrundlage:** unser berechtigtes Interesse, Fehler zu finden und zu beheben (Art. 6 Abs. 1 lit. f DSGVO). {{#if optOut}}Absturzberichte sind eingeschaltet, bis du sie unter Einstellungen, Datenschutz ausschaltest.{{/if}}{{#if consentNone}}Diese Version der App hat keinen Schalter für Absturzberichte.{{/if}}
{{/if}}
Sentry verarbeitet die Berichte in unserem Auftrag (Art. 28 DSGVO).
**Speicherdauer:** Sentry löscht Absturzberichte spätestens nach 90 Tagen.

{{/if}}
{{#if updates}}
## App-Updates

Beim Start fragt die App beim Update-Server von Expo (650 Industries, Inc., USA) nach, ob eine neuere Version des App-Codes verfügbar ist. Die Anfrage enthält eine zufällige, auf deinem Gerät gespeicherte ID (damit ein Update zuerst nur einen Teil der Geräte erreichen kann), die Plattform und die App-Version. Expo sieht deine IP-Adresse.

**Rechtsgrundlage:** unser berechtigtes Interesse, Fehlerbehebungen schnell und sicher auszuliefern (Art. 6 Abs. 1 lit. f DSGVO). Wir nutzen diese Daten für nichts anderes und speichern sie nicht selbst.

{{/if}}
{{#if auth}}
## Konto und Cloud-Sicherung

Ein Konto ist freiwillig. Wenn du dich anmeldest, nutzen wir Supabase (Supabase, Inc., USA; unser Projekt speichert die Daten in der EU) für das Konto und deine Cloud-Sicherungen.

- **Was wir speichern:** deine E-Mail-Adresse, deinen Namen, wenn du dich mit Apple anmeldest und ihn teilst, eine Nutzer-ID, deine App-Sprache und deine letzten 5 Cloud-Sicherungen. Eine Cloud-Sicherung enthält die Inhalte der App. Bei „Mit Apple anmelden“ kannst du statt deiner echten E-Mail-Adresse eine private Weiterleitungsadresse teilen.
- Anmeldecodes schicken wir an deine E-Mail-Adresse. Supabase sieht deine IP-Adresse, wenn sich die App verbindet.

**Rechtsgrundlage:** Erfüllung des Vertrags mit dir (Art. 6 Abs. 1 lit. b DSGVO): Du hast ein Konto und Cloud-Sicherungen angefordert. Supabase verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO).
**Speicherdauer:** bis du dein Konto löschst. Dabei werden dein Konto, dein Profil{{#if remotePush}}, deine Push-Tokens{{/if}} und alle Cloud-Sicherungen gelöscht. So geht es: [Konto löschen]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Push-Mitteilungen

Nur wenn du Push-Mitteilungen unter Einstellungen, Konto einschaltest und in iOS erlaubst. Die App erhält dann ein Push-Token von Expo (650 Industries, Inc., USA), das mit dem Push-Dienst von Apple arbeitet, und speichert es mit deiner Nutzer-ID und App-Sprache in unserem Supabase-Projekt. Mitteilungen senden wir über Expo, das sie an Apple weitergibt.

**Rechtsgrundlage:** deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit widerrufen, indem du Push-Mitteilungen unter Einstellungen, Konto ausschaltest.
**Speicherdauer:** Wir löschen das Token, wenn du Push-Mitteilungen ausschaltest, dich abmeldest oder dein Konto löschst, oder wenn der Push-Dienst meldet, dass es nicht mehr gültig ist.

{{/if}}
## E-Mails an uns

Wenn du uns schreibst, nutzen wir deine E-Mail-Adresse und deine Nachricht, um dir zu antworten. Wenn du aus der App schreibst, trägt sie ihre Version, dein Gerätemodell, deine iOS-Version und deine Sprache ein. Du siehst diese Angaben vor dem Senden und kannst sie löschen.

**Rechtsgrundlage:** Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b DSGVO) bei Fragen zu deinem Kauf{{#if auth}} oder Konto{{/if}}, sonst unser berechtigtes Interesse, dir zu antworten (Art. 6 Abs. 1 lit. f DSGVO).
**Speicherdauer:** bis deine Anfrage erledigt ist und keine Rückfragen mehr zu erwarten sind.

## Diese Website

Diese Seiten setzen keine Cookies und enthalten keine Analyse-Tools. Um die Seiten auszuliefern, verarbeitet unser Webhoster deine IP-Adresse in seinen Server-Logs{{#if websiteHost}} (Hoster: {{websiteHost}}){{/if}}. Rechtsgrundlage: unser berechtigtes Interesse an einer sicheren Website (Art. 6 Abs. 1 lit. f DSGVO).

## Empfänger und Übermittlung in Drittländer

- Apple Distribution International Ltd. (Irland) für Käufe, als eigenständig Verantwortlicher. Apple übermittelt Daten an Apple Inc. in den USA auf Grundlage der EU-Standardvertragsklauseln.
- RevenueCat, Inc. (USA): Übermittlung auf Grundlage der EU-Standardvertragsklauseln.
{{#if analytics}}
- TelemetryDeck GmbH (Deutschland): keine Übermittlung außerhalb der EU.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, USA): Speicherung in der EU. Sentry ist nach dem EU-U.S. Data Privacy Framework zertifiziert (Angemessenheitsbeschluss der EU-Kommission) und nutzt zusätzlich die EU-Standardvertragsklauseln.
{{/if}}
{{#if auth}}
- Supabase, Inc. (USA): Speicherung in der EU, Übermittlung auf Grundlage der EU-Standardvertragsklauseln.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, USA): zertifiziert nach dem EU-U.S. Data Privacy Framework.
{{/if}}
- Unser Webhoster und unser E-Mail-Anbieter: Verarbeiten sie Daten außerhalb der EU, dann auf Grundlage eines Angemessenheitsbeschlusses der EU-Kommission oder der EU-Standardvertragsklauseln.

Eine Kopie der Standardvertragsklauseln erhältst du auf Anfrage an {{businessEmail}}.

## Deine Rechte

Du hast das Recht auf:

- Auskunft über deine Daten und eine Kopie (Art. 15 DSGVO)
- Berichtigung falscher Daten (Art. 16 DSGVO)
- Löschung deiner Daten (Art. 17 DSGVO)
- Einschränkung der Verarbeitung (Art. 18 DSGVO)
- Datenübertragbarkeit in einem gängigen, maschinenlesbaren Format (Art. 20 DSGVO)
- Widerruf einer Einwilligung jederzeit mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)
- Beschwerde bei einer Datenschutz-Aufsichtsbehörde, insbesondere in dem EU-Land, in dem du wohnst oder arbeitest oder in dem der Verstoß stattfand (Art. 77 DSGVO). [Liste der Aufsichtsbehörden in der EU](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Widerspruchsrecht (Art. 21 DSGVO):** Soweit wir deine Daten auf Grundlage unseres berechtigten Interesses verarbeiten, kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen. {{#if privacySwitches}}Für Nutzungsstatistik und Absturzberichte geht das sofort mit den Schaltern unter Einstellungen, Datenschutz. {{/if}}Für einen Widerspruch schreibe an {{businessEmail}}.

Die meisten hier beschriebenen Daten sind nicht mit deinem Namen oder deiner E-Mail-Adresse verknüpft. Um deine Daten zu finden, fragen wir dich eventuell nach Angaben wie dem Datum eines Kaufs. Wir antworten innerhalb eines Monats.

## Musst du Daten angeben?

Nein. Um die App zu nutzen, musst du uns keine personenbezogenen Daten geben. Ohne die Kaufdaten können wir aber kein Abo bereitstellen{{#if auth}}, und ohne E-Mail-Adresse oder „Mit Apple anmelden“ kannst du kein Konto anlegen{{/if}}. Wir treffen keine ausschließlich automatisierten Entscheidungen einschließlich Profiling, die dir gegenüber rechtliche Wirkung entfalten oder dich ähnlich erheblich beeinträchtigen (Art. 22 DSGVO).

## Kinder

Die App richtet sich nicht an Kinder. Sie fragt niemanden nach dem Geburtsdatum.

In manchen Regionen, zum Beispiel in Texas und Kalifornien, schreibt uns das Gesetz vor, die Altersgruppe der Person zu prüfen, die die App nutzt. Nur dort fragt die App das iPhone danach. Das iPhone nennt nur die Altersgruppe, die zum Apple Account gehört, zum Beispiel „unter 13“, und nie das Geburtsdatum. In manchen Ländern fragt es dich vorher, ob es sie teilen darf. Die App nutzt die Altersgruppe nur, um diese Gesetze einzuhalten, speichert sie nicht und sendet sie nicht an uns.

{{#if privacySwitches}}
Gibt das iPhone an, dass diese Person unter 13 ist, fragt die App nicht nach Nutzungsstatistik und Absturzberichten und sendet beides nicht. Sie öffnet auch das Abo-Angebot nicht von selbst und bittet nicht um eine Bewertung. Die in dieser Erklärung genannten Unternehmen erhalten dann nur die übrigen oben beschriebenen Daten. Darüber hinaus erheben wir wissentlich keine Daten über Kinder unter 13.
{{/if}}
{{#if !privacySwitches}}
Gibt das iPhone an, dass diese Person unter 13 ist, öffnet die App das Angebot von {{appName}} Pro nicht von selbst und bittet nicht um eine Bewertung. Die in dieser Erklärung genannten Unternehmen erhalten dann nur das, was oben beschrieben ist. Darüber hinaus erheben wir wissentlich keine Daten über Kinder unter 13.
{{/if}}

## Nutzer außerhalb der EU

Wenn du im Vereinigten Königreich lebst, hast du nach der UK GDPR dieselben Rechte und kannst dich auch bei der britischen Datenschutzaufsicht beschweren. Wo immer du lebst, kannst du die oben genannten Rechte per E-Mail an {{businessEmail}} ausüben.

## Änderungen

Wir passen diese Datenschutzerklärung an, wenn sich die App, unsere Dienstleister oder die Rechtslage ändern. Die aktuelle Fassung steht immer auf dieser Seite.
