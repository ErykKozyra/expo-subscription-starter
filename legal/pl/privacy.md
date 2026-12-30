> TEMPLATE, review before publishing

# Polityka prywatności

Ta polityka wyjaśnia, jakie dane osobowe przetwarzają {{appName}} i ta strona, w jakim celu, na jakiej podstawie prawnej, jak długo i jakie masz prawa.

## Administrator danych

Administratorem danych w rozumieniu ogólnego rozporządzenia o ochronie danych (RODO) jest {{businessName}}, {{businessAddressInline}}. W każdej sprawie dotyczącej Twoich danych napisz na {{businessEmail}}.
{{#if dataProtectionOfficer}}
Inspektor ochrony danych: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Nasz przedstawiciel (art. 27 RODO): {{representative}}
{{/if}}

## W skrócie

- To, co tworzysz w aplikacji, zostaje na Twoim urządzeniu{{#if auth}}, chyba że się zalogujesz i zrobisz kopię w chmurze{{/if}}.
- Możesz korzystać z aplikacji bez konta.
- Nie ma reklam. Nie używamy identyfikatorów reklamowych, nie śledzimy Cię w aplikacjach ani na stronach innych firm i nie sprzedajemy Twoich danych.
{{#if privacySwitches}}
- W Ustawieniach, w sekcji Prywatność decydujesz, co aplikacja może wysyłać.
{{/if}}

## Dane na Twoim urządzeniu

Treści, które tworzysz, są zapisane tylko na Twoim urządzeniu i nie mamy do nich wglądu. Kopie zapasowe, które eksportujesz, to pliki pod Twoją kontrolą. Twoje ustawienia i ewentualne przypomnienia też są na Twoim urządzeniu. iOS wyświetla przypomnienia bez żadnego serwera.

## Zakupy

Subskrypcje kupujesz od Apple w App Store. Apple obsługuje płatności, rozliczenia, anulowanie i zwroty na własnych warunkach i według własnej polityki prywatności. W Unii Europejskiej sprzedawcą jest Apple Distribution International Ltd. Nigdy nie otrzymujemy Twoich danych płatniczych.

Do sprawdzania subskrypcji i odblokowania aplikacji używamy RevenueCat (RevenueCat, Inc., USA). Aplikacja łączy się z RevenueCat przy uruchomieniu, także wtedy, gdy nic nie zostało kupione. RevenueCat otrzymuje:

- losowy identyfikator użytkownika, który aplikacja tworzy i zapisuje na Twoim urządzeniu{{#if auth}} (po zalogowaniu zamiast niego identyfikator Twojego konta){{/if}}
- dane zakupu, które Apple przekazuje dla tej aplikacji: produkty, ceny, daty, stan okresu próbnego i odnowienia
- identyfikator, który iOS nadaje na Twoim urządzeniu wszystkim aplikacjom jednego twórcy (identifier for vendor)
- dane techniczne, takie jak adres IP, typ urządzenia, wersja iOS i aplikacji, język i kraj
{{#if analytics}}
- zahaszowany identyfikator instalacji ze statystyk użycia, dopóki są włączone (zob. niżej)
{{/if}}

RevenueCat pokazuje nam też sumy: ile osób uruchomiło aplikację, w jakich krajach i co zostało kupione.

**Podstawa prawna:** wykonanie umowy z Tobą (art. 6 ust. 1 lit. b RODO). Bez tych danych nie możemy zapewnić subskrypcji, za którą płacisz. W przypadku sum to nasz prawnie uzasadniony interes, czyli wiedza o tym, jak aplikacja się sprzedaje (art. 6 ust. 1 lit. f RODO). RevenueCat przetwarza dane w naszym imieniu jako podmiot przetwarzający (art. 28 RODO).
**Okres przechowywania:** dopóki korzystasz z aplikacji. Twój rekord w RevenueCat usuwamy na żądanie, chyba że przepisy nakazują nam go przechowywać.

{{#if analytics}}
## Statystyki użycia

Żeby wiedzieć, z których części aplikacji ludzie korzystają i gdzie się zatrzymują, aplikacja wysyła statystyki użycia do TelemetryDeck (TelemetryDeck GmbH, Niemcy; hosting w UE).

- **Co jest wysyłane:** zdarzenia, takie jak „otwarcie ekranu” czy „zakończenie zakupu”, ze stałymi wartościami i liczbami, czas, losowy identyfikator sesji oraz język aplikacji i ustawienie regionu. Nigdy Twoje treści, imię i nazwisko, adres e-mail ani identyfikator reklamowy.
- **Identyfikator instalacji:** losowy identyfikator, który aplikacja tworzy i zapisuje na Twoim urządzeniu. Aplikacja haszuje go przed wysłaniem, a TelemetryDeck haszuje go ponownie z własną tajną wartością. Według TelemetryDeck na podstawie przechowywanych danych nie da się Cię zidentyfikować.
- **Powiązanie z zakupami:** RevenueCat też otrzymuje zahaszowany identyfikator instalacji, żebyśmy widzieli, które kroki w aplikacji prowadzą do zakupu.
- Przy każdym wysłaniu Twój adres IP dociera do serwera TelemetryDeck, jak przy każdym połączeniu z internetem.

{{#if optIn}}
**Podstawa prawna:** Twoja zgoda (art. 6 ust. 1 lit. a RODO). Zapisanie identyfikatora instalacji na Twoim urządzeniu też wymaga Twojej zgody (art. 5 ust. 3 dyrektywy 2002/58/WE i przepisy krajowe, które ją wdrażają). Aplikacja nie tworzy identyfikatora instalacji i nic nie wysyła, dopóki nie wyrazisz zgody na pierwszym ekranie. Zgodę możesz w każdej chwili cofnąć w Ustawieniach, w sekcji Prywatność. Nie wpływa to na zgodność z prawem tego, co wysłano wcześniej.
{{/if}}
{{#if !optIn}}
**Podstawa prawna:** nasz prawnie uzasadniony interes, czyli ulepszanie aplikacji, jej wprowadzenia i oferty subskrypcji (art. 6 ust. 1 lit. f RODO). {{#if optOut}}Statystyki użycia są włączone, dopóki ich nie wyłączysz w Ustawieniach, w sekcji Prywatność.{{/if}}{{#if consentNone}}Ta wersja aplikacji nie ma przełącznika statystyk użycia.{{/if}}
{{/if}}
{{#if !consentNone}}
Gdy wyłączysz statystyki użycia, niewysłane dane są usuwane z Twojego urządzenia, a identyfikator instalacji jest usuwany z RevenueCat.
{{/if}}
**Okres przechowywania:** TelemetryDeck przechowuje statystyki w postaci, której według TelemetryDeck nie da się już powiązać z Tobą. Używamy ich, dopóki oferujemy aplikację.

{{/if}}
{{#if crashReports}}
## Raporty o awariach

Gdy aplikacja ulegnie awarii albo trafi na błąd, wysyła raport do Sentry (Functional Software, Inc., USA). Raporty przechowujemy w unijnym regionie danych Sentry (Frankfurt, Niemcy).

- **Co jest wysyłane:** błąd i miejsce w kodzie, w którym wystąpił, wersja i język aplikacji, model urządzenia, wersja iOS, szczegóły techniczne, takie jak wolna pamięć, oraz ekrany otwarte tuż przed błędem. Tekst, który mógłby pochodzić z Twoich treści, jest usuwany przed wysłaniem. Bez zrzutów ekranu, bez identyfikatora konta, bez adresu e-mail.
- Sentry otrzymuje Twój adres IP z każdym raportem. Ustawiliśmy Sentry tak, żeby go nie zapisywał.

{{#if optIn}}
**Podstawa prawna:** Twoja zgoda (art. 6 ust. 1 lit. a RODO; dla zapisywania i odczytu danych na Twoim urządzeniu także art. 5 ust. 3 dyrektywy 2002/58/WE). Aplikacja nie wysyła raportów, dopóki nie wyrazisz zgody na pierwszym ekranie. Zgodę możesz w każdej chwili cofnąć w Ustawieniach, w sekcji Prywatność. Nie wpływa to na zgodność z prawem tego, co wysłano wcześniej.
{{/if}}
{{#if !optIn}}
**Podstawa prawna:** nasz prawnie uzasadniony interes, czyli znajdowanie i naprawianie błędów (art. 6 ust. 1 lit. f RODO). {{#if optOut}}Raporty o awariach są włączone, dopóki ich nie wyłączysz w Ustawieniach, w sekcji Prywatność.{{/if}}{{#if consentNone}}Ta wersja aplikacji nie ma przełącznika raportów o awariach.{{/if}}
{{/if}}
Sentry przetwarza raporty w naszym imieniu jako podmiot przetwarzający (art. 28 RODO).
**Okres przechowywania:** Sentry usuwa raporty najpóźniej po 90 dniach.

{{/if}}
{{#if updates}}
## Aktualizacje aplikacji

Przy starcie aplikacja pyta serwer aktualizacji Expo (650 Industries, Inc., USA), czy jest nowsza wersja jej kodu. Zapytanie zawiera losowy identyfikator zapisany na Twoim urządzeniu (pozwala najpierw udostępnić aktualizację części urządzeń), platformę i wersję aplikacji. Expo widzi Twój adres IP.

**Podstawa prawna:** nasz prawnie uzasadniony interes, czyli szybkie i bezpieczne dostarczanie poprawek (art. 6 ust. 1 lit. f RODO). Nie używamy tych danych do niczego innego i sami ich nie przechowujemy.

{{/if}}
{{#if auth}}
## Konto i kopia w chmurze

Konto jest dobrowolne. Jeśli się zalogujesz, używamy Supabase (Supabase, Inc., USA; nasz projekt przechowuje dane w UE) do obsługi konta i kopii w chmurze.

- **Co przechowujemy:** Twój adres e-mail, imię i nazwisko, jeśli logujesz się przez Apple i je udostępnisz, identyfikator użytkownika, język aplikacji i 5 najnowszych kopii w chmurze. Kopia w chmurze zawiera treści z aplikacji. Przy logowaniu przez Apple możesz udostępnić prywatny adres przekierowujący zamiast prawdziwego adresu e-mail.
- Kody logowania wysyłamy na Twój adres e-mail. Supabase widzi Twój adres IP, gdy aplikacja się z nim łączy.

**Podstawa prawna:** wykonanie umowy z Tobą (art. 6 ust. 1 lit. b RODO): to Ty prosisz o konto i kopie w chmurze. Supabase przetwarza dane w naszym imieniu jako podmiot przetwarzający (art. 28 RODO).
**Okres przechowywania:** do usunięcia konta. Usunięcie kasuje konto, profil{{#if remotePush}}, tokeny push{{/if}} i wszystkie kopie w chmurze. Jak to zrobić: [Usuń swoje konto]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Powiadomienia push

Tylko jeśli włączysz powiadomienia push w Ustawieniach, w sekcji Konto, i zezwolisz na nie w iOS. Aplikacja dostaje wtedy token push od Expo (650 Industries, Inc., USA), który działa z usługą push Apple, i zapisuje go z Twoim identyfikatorem użytkownika i językiem aplikacji w naszym projekcie Supabase. Powiadomienia wysyłamy przez Expo, które przekazuje je do Apple.

**Podstawa prawna:** Twoja zgoda (art. 6 ust. 1 lit. a RODO). Możesz ją w każdej chwili cofnąć, wyłączając powiadomienia push w Ustawieniach, w sekcji Konto.
**Okres przechowywania:** usuwamy token, gdy wyłączysz powiadomienia push, wylogujesz się albo usuniesz konto, albo gdy usługa push zgłosi, że token jest nieważny.

{{/if}}
## Wiadomości do nas

Gdy do nas piszesz, używamy Twojego adresu e-mail i wiadomości, żeby Ci odpowiedzieć. Gdy piszesz z aplikacji, wpisuje ona swoją wersję, model urządzenia, wersję iOS i język. Widzisz to przed wysłaniem i możesz to usunąć.

**Podstawa prawna:** wykonanie umowy (art. 6 ust. 1 lit. b RODO) przy pytaniach o zakup{{#if auth}} lub konto{{/if}}, w pozostałych sprawach nasz prawnie uzasadniony interes, czyli odpowiedź na wiadomość (art. 6 ust. 1 lit. f RODO).
**Okres przechowywania:** do załatwienia sprawy, gdy nie spodziewamy się już dalszych pytań.

## Ta strona

Te strony nie zapisują plików cookie i nie mają narzędzi analitycznych. Żeby je wyświetlić, nasz dostawca hostingu przetwarza Twój adres IP w logach serwera{{#if websiteHost}} (hosting: {{websiteHost}}){{/if}}. Podstawa prawna: nasz prawnie uzasadniony interes, czyli bezpieczna strona (art. 6 ust. 1 lit. f RODO).

## Odbiorcy i przekazywanie danych poza UE

- Apple Distribution International Ltd. (Irlandia) w zakresie zakupów, jako odrębny administrator. Apple przekazuje dane do Apple Inc. w USA na podstawie standardowych klauzul umownych UE.
- RevenueCat, Inc. (USA): przekazywanie na podstawie standardowych klauzul umownych UE.
{{#if analytics}}
- TelemetryDeck GmbH (Niemcy): bez przekazywania poza UE.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, USA): dane przechowywane w UE. Sentry ma certyfikację w ramach EU-U.S. Data Privacy Framework (decyzja Komisji Europejskiej stwierdzająca odpowiedni stopień ochrony) i stosuje też standardowe klauzule umowne UE.
{{/if}}
{{#if auth}}
- Supabase, Inc. (USA): dane przechowywane w UE, przekazywanie na podstawie standardowych klauzul umownych UE.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, USA): certyfikacja w ramach EU-U.S. Data Privacy Framework.
{{/if}}
- Nasz dostawca hostingu i nasz dostawca poczty: jeśli przetwarzają dane poza UE, to na podstawie decyzji Komisji Europejskiej stwierdzającej odpowiedni stopień ochrony albo standardowych klauzul umownych UE.

Kopię standardowych klauzul umownych możesz dostać na prośbę wysłaną na {{businessEmail}}.

## Twoje prawa

Masz prawo:

- dostępu do swoich danych i otrzymania ich kopii (art. 15 RODO)
- sprostowania nieprawidłowych danych (art. 16 RODO)
- usunięcia danych (art. 17 RODO)
- ograniczenia przetwarzania (art. 18 RODO)
- otrzymania danych w powszechnie używanym formacie nadającym się do odczytu maszynowego (art. 20 RODO)
- cofnięcia zgody w dowolnym momencie, ze skutkiem na przyszłość (art. 7 ust. 3 RODO)
- wniesienia skargi do organu nadzorczego, zwłaszcza w kraju UE, w którym mieszkasz lub pracujesz albo w którym doszło do naruszenia (art. 77 RODO); w Polsce do Prezesa Urzędu Ochrony Danych Osobowych. [Lista organów nadzorczych w UE](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Prawo sprzeciwu (art. 21 RODO):** gdy przetwarzamy Twoje dane na podstawie naszego prawnie uzasadnionego interesu, możesz w każdej chwili wnieść sprzeciw z przyczyn związanych z Twoją szczególną sytuacją. {{#if privacySwitches}}Dla statystyk użycia i raportów o awariach od razu działają przełączniki w Ustawieniach, w sekcji Prywatność. {{/if}}Sprzeciw wyślij na {{businessEmail}}.

Większość opisanych tu danych nie jest powiązana z Twoim imieniem, nazwiskiem ani adresem e-mail. Żeby znaleźć Twoje dane, możemy poprosić o szczegóły, na przykład datę zakupu. Odpowiadamy w ciągu miesiąca.

## Czy musisz podawać dane?

Nie. Do korzystania z aplikacji nie musisz podawać nam żadnych danych osobowych. Bez danych zakupu nie możemy jednak zapewnić subskrypcji{{#if auth}}, a bez adresu e-mail albo logowania przez Apple nie założysz konta{{/if}}. Nie podejmujemy decyzji opartych wyłącznie na zautomatyzowanym przetwarzaniu, w tym profilowaniu, które wywołują wobec Ciebie skutki prawne lub w podobny sposób istotnie na Ciebie wpływają (art. 22 RODO).

## Dzieci

Aplikacja nie jest skierowana do dzieci. Nikogo nie pyta o datę urodzenia.

W niektórych miejscach, na przykład w Teksasie i Kalifornii, prawo każe nam sprawdzić przedział wiekowy osoby, która używa aplikacji. Tylko tam aplikacja pyta o niego iPhone'a. iPhone podaje sam przedział z konta Apple, na przykład „poniżej 13 lat”, i nigdy nie podaje daty urodzenia. W niektórych krajach najpierw pyta Cię, czy może go udostępnić. Aplikacja używa przedziału tylko po to, żeby spełnić te przepisy, nie zapisuje go i nie wysyła go do nas.

{{#if privacySwitches}}
Gdy iPhone poda, że ta osoba ma mniej niż 13 lat, aplikacja nie pyta o statystyki użycia ani raporty o awariach i ich nie wysyła. Nie otwiera też sama oferty subskrypcji i nie prosi o ocenę. Firmy wymienione w tej polityce dostają wtedy tylko pozostałe dane opisane wyżej. Żadnych innych danych o dzieciach poniżej 13 lat świadomie nie zbieramy.
{{/if}}
{{#if !privacySwitches}}
Gdy iPhone poda, że ta osoba ma mniej niż 13 lat, aplikacja nie otwiera sama oferty {{appName}} Pro i nie prosi o ocenę. Firmy wymienione w tej polityce dostają wtedy tylko to, co jest opisane wyżej. Żadnych innych danych o dzieciach poniżej 13 lat świadomie nie zbieramy.
{{/if}}

## Użytkownicy spoza UE

Jeśli mieszkasz w Wielkiej Brytanii, UK GDPR daje Ci te same prawa i możesz też złożyć skargę do brytyjskiego organu ochrony danych. Niezależnie od miejsca zamieszkania możesz korzystać z powyższych praw, pisząc na {{businessEmail}}.

## Zmiany

Aktualizujemy tę politykę, gdy zmienia się aplikacja, nasi dostawcy albo prawo. Aktualna wersja jest zawsze na tej stronie.
