# UI-05 — Instrukcja ręcznego odbioru i raport testów

Branch: `feature/dashboard-card-order-20261205`  
Decyzja: `docs/decisions/ui-05-dashboard-card-order.md`

## Przechowywanie preferencji

| Element | Wartość |
|---|---|
| Tabela | `public.profile_dashboard_preferences` |
| Widoczność | `visible_modules text[]` (bez zmiany semantyki Fazy 3) |
| Kolejność | `module_order text[]` (migracja `20261205181200_profile_dashboard_module_order.sql`) |
| Zakres | per `profil_id` (= `auth.uid()`), nie per gospodarstwo |
| RLS | select/insert/update tylko własny wiersz |
| Domyślna kolejność | brak wiersza **lub** `module_order = {}` → kolejność rejestru |
| Zapis | Server Action `saveDashboardPreferences` — jeden atomowy upsert |

Ukrycie karty nie usuwa jej z `module_order`. Ponowne włączenie wraca na
zapamiętaną pozycję. Nowe klucze z rejestru doklejane są na końcu.
Nieznane/usunięte klucze są ignorowane bez błędu.

## Odczyt i zgodność wsteczna

Dashboard i zakładka personalizacji korzystają z jednego loadera
(`src/lib/dashboard/dashboard-preferences-read.ts`):

1. Zapytanie podstawowe pobiera `visible_modules` **i** `module_order` — przy
   zdrowym wdrożeniu jest dokładnie jedno zapytanie.
2. Fallback pobierający samo `visible_modules` uruchamia się **wyłącznie** przy
   błędzie jednoznacznie wskazującym na brak kolumny (`42703`, `PGRST204` albo
   komunikat o `module_order` + „does not exist”/„schema cache”).
3. Błędy RLS (`42501`), wygasła sesja i inne błędy bazy **nie** uruchamiają
   fallbacku. Strona pokazuje wtedy jawny komunikat błędu zamiast udawać, że
   użytkownik nie ma preferencji.
4. Gdy kolumny jeszcze nie ma (aplikacja wdrożona przed migracją), widoczność
   działa z zapisanych danych, a kolejność pochodzi z rejestru. Zapis nowej
   kolejności zwraca kontrolowany błąd do czasu zastosowania migracji.

## Semantyka zapisu

| Przypadek | Zachowanie |
|---|---|
| Starszy formularz bez pola `module_order` | zachowuje dotychczasową kolejność (pole nie trafia do payloadu) |
| Jawne „Przywróć domyślną kolejność” | zapisuje pustą tablicę `{}` |
| Poprawna kolejność z formularza | zapisuje nową kolejność (znane klucze, bez duplikatów) |
| Błędny payload | kontrolowany błąd `dashboard_invalid_payload`, bez zapisu |

Widoczność i kolejność są zapisywane jednym `upsert`, więc błąd nie pozostawia
częściowo zapisanych preferencji.

## Kolejność wdrażania (właściciel)

Migracja musi trafić na środowisko **przed** wdrożeniem kodu aplikacji:

1. Sprawdź stan: `npx supabase migration list` (bez zmian w bazie).
2. Podgląd: `npx supabase db push --dry-run`.
3. Zastosuj migrację na Preview: `npx supabase db push`.
4. Potwierdź wpis w `supabase migration list`.
5. Wdróż aplikację (Vercel Preview/Production).
6. Powtórz kroki 1–4 dla Production przed wdrożeniem aplikacji na Production.

**Nie używaj `db push --include-all`.** Repozytorium zawiera migracje z
timestampem (`20261010135634`, `20261126145354`, `20261205181200`); kolejność
wyznacza nazwa, a `--include-all` mógłby ponowić historię spoza zakresu.

Agent nie wykonuje migracji na hostowanym Supabase i nie uruchamia
Dockera/Supabase — te kroki należą do właściciela.

## Testy wykonane automatycznie

| Warstwa | Zakres |
|---|---|
| Unit (`tests/unit/dashboard-preferences.test.ts`) | rozstrzyganie zapisu (brak pola → preserve, jawny reset → `[]`, custom → zapis, błędny payload), odczyt z fallbackiem tylko przy braku kolumny, brak fallbacku dla RLS/auth, jedno zapytanie przy zdrowym odczycie |
| pgTAP (`supabase/tests/20261205_profile_dashboard_module_order.test.sql`) | domyślna wartość `{}`, odczyt/zapis własnego wiersza, izolacja dwóch użytkowników w tym samym gospodarstwie, nieudany zapis krzyżowy nie zmienia danych, brak dostępu dla `anon` |
| E2E (`tests/e2e/dashboard-card-order.spec.ts`) | przeciąganie myszą, symulowane zdarzenia dotykowe (pointer events, **nie** fizyczny telefon), utrata pointer capture bez wciśniętego wskaźnika (anulowanie gestu; utrata przy wciśniętym wskaźniku jest odzyskiwana, bo Chromium gubi capture przy przenoszeniu wiersza), Escape, minimalny ruch bez zmiany, wylogowanie i ponowne logowanie, dwóch użytkowników jednego gospodarstwa, starszy formularz bez `module_order`, reset, ukrycie karty z pamięcią pozycji, klawiatura |

Spec E2E jest wpisany w `testMatch` w `playwright.config.ts`; bez tego
Playwright pomijał plik. Migracja jest aplikowana w efemerycznym Supabase CI.

### Wynik CI

Wynik dla commitu `a64d8b3b8256d93d280efe20e2f63263f2b9a3fc` (run CI
`47548799999`, workflow pull_request):

| Check | Wynik | Szczegóły |
|---|---|---|
| App | PASS | logic tests, lint, build |
| Database (pgTAP) | PASS | 24 pliki, 1149 testów; migracja `20261205181200_profile_dashboard_module_order.sql` zastosowana w efemerycznym Supabase |
| Database CLI 2.109.1 | PASS | zgodność CLI |
| Database CLI 2.120.0 | PASS | zgodność CLI |
| E2E (local) | PASS | 113 passed, 0 failed, 3 skipped (cały suite) |
| E2E — UI-05 | PASS | 10/10 testów z `dashboard-card-order.spec.ts`, pierwsza próba, bez retry |
| Vercel Preview | PASS | deployment zakończony |

Liczby E2E pochodzą z artefaktu `e2e-main-diagnostics` (`attempts.json`) dla
tego commitu, nie tylko z końcowego podsumowania. Trzy pominięte testy to
istniejące wcześniej skips poza UI-05: dwa testy autoryzacji M4D.8 wymagające
zatwierdzonego fixture przeglądarki oraz jeden test `roles-invites-disabled`
uruchamiany osobno z wyłączonym feature flagiem.

## Testy oczekujące / poza automatyzacją

- **Błąd zapisu bez utraty preferencji** — brak w E2E wstrzykiwania awarii bazy.
  Pokryte testem jednostkowym (payload `preserve` nie zawiera `module_order`)
  oraz pgTAP (nieudany zapis krzyżowy nie zmienia wiersza). Nie oznaczamy tego
  jako pełnego testu E2E.
- **Odczyt przy braku kolumny na prawdziwej bazie** — nie da się usunąć kolumny
  w efemerycznym środowisku E2E; scenariusz pokryty testem jednostkowym z
  podstawionym zapytaniem.
- **Fizyczny telefon** — test dotykowy używa symulowanych pointer events.
  Wymagany ręczny odbiór na urządzeniu.
- **Auto-scroll podczas przeciągania** — nie zaimplementowany; ograniczenie i
  backlog opisane w decyzji.
- **Zrzuty ekranu przed/podczas/po** — wymagają zalogowanego konta na Preview
  po migracji; wykonuje właściciel.

## Checklist ręcznego odbioru

### Desktop

1. Zaloguj się jako użytkownik A.
2. Otwórz Dashboard i zanotuj domyślną kolejność kart (zrzut **przed**).
3. Ustawienia → Personalizacja Dashboardu.
4. Przeciągnij uchwyt karty w dół; użyj też przycisków góra/dół (zrzut **podczas**).
5. Ukryj jedną kartę ze środka listy; zapisz widok.
6. Dashboard: ukryta karta znika, pozostałe zachowują nową kolejność (zrzut **po**).
7. Włącz ponownie ukrytą kartę; zapisz — wraca na zapamiętaną pozycję.
8. Odśwież stronę i wyloguj/zaloguj — kolejność bez zmian.
9. „Przywróć domyślną kolejność” → Zapisz widok → Dashboard wraca do rejestru.
10. Sprawdź tryb jasny, ciemny i dynamiczny (Rytm domu).
11. Podczas przeciągania naciśnij Escape — kolejność wraca do stanu sprzed gestu.

### Mobile (~390×844)

1. Personalizacja: przewijanie listy działa normalnie.
2. Przeciąganie **tylko** za uchwyt; gest na treści nie blokuje scrolla.
3. Przyciski góra/dół działają.
4. Dashboard po zapisie pokazuje tę samą kolejność co lista (tylko widoczne karty).

### Klawiatura

1. Fokus na wierszu listy (Tab).
2. `ArrowDown` / `ArrowUp` zmienia pozycję; fokus podąża.
3. Przyciski góra/dół dostępne z klawiatury; stany disabled na krańcach.
4. `aria-live` ogłasza nową pozycję; wiersz ma `aria-posinset`/`aria-setsize`.

### Dwóch domowników

1. Użytkownik A ustawia kolejność A.
2. Użytkownik B (to samo gospodarstwo) widzi domyślną lub własną kolejność B.
3. Zmiana A nie wpływa na B.

### Błąd zapisu / regresja

1. Przy niedostępnej migracji zapis pokazuje kontrolowany błąd; poprzednie
   ustawienia pozostają.
2. Ukrywanie/pokazywanie kart bez zmiany kolejności nadal działa.
3. Empty state „wszystkie ukryte” i link do personalizacji bez regresji.

## Zrzuty do PR

Dołączyć do opisu PR (desktop + mobile):

1. Dashboard przed zmianą kolejności,
2. Ustawienia / personalizacja w trakcie zmiany (uchwyt / przyciski),
3. Dashboard po zapisanej nowej kolejności.

Zrzuty wymagają zalogowanego konta na Preview (lub lokalnego Supabase
uruchomionego przez właściciela) po zastosowaniu migracji
`20261205181200_profile_dashboard_module_order.sql`. Agent nie ma danych
logowania ani nie może samodzielnie uruchamiać Dockera/Supabase, dlatego
zrzuty wykonuje właściciel podczas ręcznego odbioru.
