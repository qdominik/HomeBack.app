# Hauso — kierunek produktowy listy zakupów

Właściciel zatwierdził kierunek listy zakupów 5 grudnia 2026 r. 11 grudnia właściciel zlecił implementację SF-01 po trzech sesjach zakończonych wynikiem 21 PASS i decyzją GO. Zakres obejmuje działania sprawdzone na wspólnej liście i organizację według sklepów.

Dokument zapisuje ustalenia właściciela z retrospektywy MDF `hauso-shopping-list-product-direction-2026-12-05.md` z 5 grudnia 2026 r. Podstawowe zasady, decyzje odłożone i zmiany wobec wcześniejszych propozycji są zapisane bezpośrednio poniżej. [Rejestr decyzji](../decisions/decision-log.md) zachowuje historię. W materiale źródłowym nie ma wyników testów z użytkownikami.

## Cel i cztery filary

Lista zakupów służy wspólnej pamięci domu. Listonic jest punktem odniesienia dla funkcjonalności i prostoty. Hauso zachowuje własny interfejs i sposób wdrożenia.

1. **Simply First** zakłada niski próg wejścia i prosty, przyjazny interfejs.
2. **Let's Go** zakłada dobrowolne kategorie i przypisywanie sklepów. Integracje z istniejącymi funkcjami Hauso, w tym Rytmem domu, są odłożone do czasu potwierdzenia ich wartości w testach.
3. **Efekt WOW** to hipoteza pomocy w odpowiednim kontekście, np. przypomnienia o płynie do spryskiwaczy podczas wizyty w Castoramie.
4. **Przyjazne odłożenie w czasie** oznacza, że niezrealizowany zakup pozostaje na liście na później. Jeśli testy uzasadnią wprowadzenie przypomnień, użytkownik będzie mógł je zignorować bez działania i wyjaśnienia.

## Zasady podstawowego doświadczenia

- Po instalacji lub pierwszym uruchomieniu użytkownik może natychmiast zacząć tworzyć listę, bez kreatora lub obowiązkowej konfiguracji. Wymagana jest tylko nazwa produktu.
- Użytkownik sam decyduje, co jest ważne — bez oceniania i uprzywilejowania zakupów codziennych, okazjonalnych lub cyklicznych.
- Podstawowa relacja to produkt → sklep; przypisanie sklepu jest dobrowolne. Kategoria i lokalizacja sklepu są dodatkowymi informacjami. Możliwe jest podanie samego produktu, produktu i kategorii lub produktu, kategorii i preferowanego sklepu; nie są to obowiązkowe etapy ani tryby.
- Ewentualne sugestie mają ograniczać wysiłek; brak danych lub dopasowania nie może zablokować dodania produktu. Jawny wybór użytkownika ma pierwszeństwo, a kategoria nie może ograniczać ręcznego przypisania do skonfigurowanego sklepu.
- Rozważać tylko sklepy już skonfigurowane przez gospodarstwo. Ewentualna pomoc AI może sugerować tylko istniejące kategorie i sklepy dostępne w danym gospodarstwie, bez samodzielnego ich tworzenia; AI nie jest wymagane w podstawowym przepływie, a jego implementacja nie została rozstrzygnięta.
- Nie przekształcać listy w system kontroli wydatków, budżetu czy konsumpcji. Zarządzanie inwentarzem nie może być warunkiem korzystania z listy.

## Hipotezy i odłożone decyzje

Kreator pierwszego użycia pozostaje odłożony; jeśli testy wykażą potrzebę, może być wyłącznie opcjonalny. Sugestie z historii, autouzupełnianie, głos, zdjęcie, wprowadzanie zbiorcze, zakupy cykliczne, AI i przypomnienia kontekstowe są hipotezami do testów. Należy sprawdzić całkowity wysiłek, błędy i korekty; dla powiadomień także trafność, koszt przerwania i prywatność. Lokalizacja jest opcjonalna i używana tylko wtedy, gdy użytkownik jej potrzebuje. Pozycję dodaną jawnie odróżniać od wnioskowanej potrzeby zakupu.

Integracje z istniejącymi funkcjami, w tym Rytmem domu, kategoriami i inwentarzem, są odłożone do czasu wykazania praktycznej wartości w testach. Nie budować nowej funkcji wyłącznie po to, aby ją zintegrować. Wcześniejsza propozycja integracji z zewnętrznymi aplikacjami list zakupów również nie jest decyzją o realizacji.

## Zmiana kierunku po retrospektywie MDF

| Temat | Wcześniejsza propozycja | Decyzja właściciela z 5 grudnia 2026 r. |
| --- | --- | --- |
| Co trafia na listę | Aktywna pomoc miała skupiać się na rzadziej kupowanych produktach cyklicznych. | Użytkownik sam decyduje, które produkty dodać. Wystarczy nazwa produktu. |
| Pierwsze użycie | Rozważano kreator konfiguracji. | Można zacząć od razu. Kreator jest odłożony i może wrócić jako dobrowolna opcja po potwierdzeniu potrzeby w testach. |
| Automatyzacja i przypomnienia | Rozważano zaawansowaną automatyzację i powiadomienia zależne od lokalizacji. | Automatyzacja i pomoc kontekstowa są hipotezami do sprawdzenia w testach. |
| Integracje | Rozważano połączenia z innymi funkcjami Hauso. | Integracje z istniejącymi funkcjami wrócą do oceny po potwierdzeniu praktycznej wartości w testach. |

## Wcześniejsze ustalenia w repozytorium

| Wcześniejszy zapis | Jak go stosować po 5 grudnia |
| --- | --- |
| Lista zakupów w fazie 2 [roadmapy](homebase-product-spec.md#9-roadmap-i-fazy-rozwoju) | To zapis wcześniejszego planu. Zakres wydania i termin wymagają osobnej decyzji właściciela po testach. |
| „Lista zakupów z podziałem na sklepy” w dokumentach [fazy 2 dashboardu](../decisions/phase-2-design-system-dashboard-foundation.md#dodawanie-przyszłych-modułów) i [fazy 3 dashboardu](../decisions/phase-3-dashboard-personalization.md#przygotowanie-pod-przyszłe-moduły) | To przykład przyszłego modułu. Użytkownik może dodać produkt bez przypisywania go do sklepu. Wpis `shopping-list` o statusie `soon` dokumentuje [faza 4b dashboardu](../decisions/phase-4b-dashboard-module-runtime-registry.md#nowe-wpisy-w-rejestrze). |
| Integracja z aplikacjami list zakupów w fazie 5 [specyfikacji](homebase-product-spec.md#10-integracje) | To wcześniejsza propozycja. Ewentualna realizacja wymaga osobnej oceny użyteczności i decyzji. |

## Dalsze decyzje

Do oceny nowych funkcji stosuj [filtr decyzji produktowych](homebase-product-spec.md#filtr-decyzji-produktowych). Wyniki testów, w tym wyniki podważające hipotezę, stanowią podstawę kolejnej decyzji właściciela. Zakres implementacji SF-01 i sposób przechowywania zakupów zapisano w rejestrze decyzji z 11 grudnia. Termin publikacji pozostaje otwarty. Hipotezy zbiera [backlog listy zakupów](homebase-product-spec.md#backlog-produktowy--lista-zakupów-2026-12-05).
