# Hauso — kierunek produktowy listy zakupów

Właściciel zatwierdził kierunek produktu 5 grudnia 2026 r. Lista zakupów pozostaje poza obecnym MVP. Każda decyzja wdrożeniowa wymaga testów z użytkownikami i osobnej zgody właściciela. W sprzecznych punktach obowiązuje kierunek z 5 grudnia. Historię wcześniejszych propozycji zawiera [rejestr decyzji](../decisions/decision-log.md).

Podstawą jest retrospektywa MDF `hauso-shopping-list-product-direction-2026-12-05.md`. Materiał zawiera decyzję właściciela. Wyniki testów z użytkownikami pozostają do zebrania.

## Cel i cztery filary

Lista zakupów służy wspólnej pamięci domu. Listonic jest punktem odniesienia dla funkcjonalności i prostoty. Hauso zachowuje własny interfejs i sposób wdrożenia.

1. **Simply First:** niski próg wejścia i prosty, przyjazny interfejs.
2. **Let's Go:** dobrowolne kategorie, przypisania sklepów i sensowne związki z istniejącymi funkcjami Hauso, w tym Rytmem domu — integracje dopiero po testach.
3. **Efekt WOW:** pomoc w odpowiednim kontekście, np. przypomnienie o płynie do spryskiwaczy podczas wizyty w Castoramie. To hipoteza, nie zatwierdzona funkcja.
4. **Przyjazne odłożenie w czasie:** pomoc bez presji; niezrealizowany zakup pozostaje na liście na później. Ignorowanie przypomnienia nie wymaga działania ani wyjaśnienia. Przypomnienia pozostają hipotezą.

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

## Wcześniejsze ustalenia w repozytorium

| Wcześniejszy zapis | Jak go stosować po 5 grudnia |
| --- | --- |
| Lista zakupów w fazie 2 [roadmapy](homebase-product-spec.md#9-roadmap-i-fazy-rozwoju) | To zapis wcześniejszego planu. Zakres wydania i termin wymagają osobnej decyzji właściciela po testach. |
| „Lista zakupów z podziałem na sklepy” w dokumentach [fazy 2 dashboardu](../decisions/phase-2-design-system-dashboard-foundation.md#dodawanie-przyszłych-modułów) i [fazy 3 dashboardu](../decisions/phase-3-dashboard-personalization.md#przygotowanie-pod-przyszłe-moduły) | To przykład przyszłego modułu. Użytkownik może dodać produkt bez przypisywania go do sklepu. Wpis `shopping-list` o statusie `soon` dokumentuje [faza 4b dashboardu](../decisions/phase-4b-dashboard-module-runtime-registry.md#nowe-wpisy-w-rejestrze). |
| Integracja z aplikacjami list zakupów w fazie 5 [specyfikacji](homebase-product-spec.md#10-integracje) | To wcześniejsza propozycja. Ewentualna realizacja wymaga osobnej oceny użyteczności i decyzji. |

## Filtr decyzji i dalsze kroki

Przed decyzją o dowolnej nowej funkcji Hauso odpowiedzieć:

1. Jaki wysiłek oszczędza użytkownikowi w kontekście wspólnej pamięci domu?
2. Jaki nowy wysiłek, ryzyko lub złożoność wprowadza?
3. Jakie wyniki testów użytkowników potwierdzają, że korzyści przewyższają koszty?

Nie zastępować dowodów intuicją, listą funkcji, rekomendacją AI ani analizą SWOT. Przy braku wyników zapisać hipotezę do sprawdzenia. Testy, także wyniki podważające hipotezę, stanowią podstawę kolejnej decyzji właściciela. Rozwiązania techniczne, zakres wydania i progi akceptacji pozostają nierozstrzygnięte. Backlog znajduje się w [specyfikacji](homebase-product-spec.md#backlog-produktowy--lista-zakupów-2026-12-05).
