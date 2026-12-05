# UI-05 — Instrukcja ręcznego odbioru i raport testów

Branch: `feature/dashboard-card-order-20261205`  
Decyzja: `docs/decisions/ui-05-dashboard-card-order.md`

## Przechowywanie preferencji

| Element | Wartość |
|---|---|
| Tabela | `public.profile_dashboard_preferences` |
| Widoczność | `visible_modules text[]` (bez zmiany semantyki Fazy 3) |
| Kolejność | `module_order text[]` (migracja `0027`) |
| Zakres | per `profil_id` (= `auth.uid()`), nie per gospodarstwo |
| RLS | select/insert/update tylko własny wiersz |
| Domyślna kolejność | brak wiersza **lub** `module_order = {}` → kolejność rejestru |
| Zapis | Server Action `saveDashboardPreferences` — atomowy upsert obu pól |
| Odczyt | `resolveVisibleDashboardModules(visible, order)` + filtr ról |

Ukrycie karty nie usuwa jej z `module_order`. Ponowne włączenie wraca na
zapamiętaną pozycję. Nowe klucze z rejestru doklejane są na końcu.
Nieznane/usunięte klucze są ignorowane bez błędu.

## Migracja (właściciel)

Przed Preview/Production z działającym zapisem kolejności:

```bash
# lokalnie — tylko gdy Docker/Supabase jest już uruchomione przez właściciela
npx supabase db push
# albo db reset w kontrolowanym środowisku dev
```

Bez migracji `0027` kolumna `module_order` nie istnieje — zapis preferencji
skończy się błędem, a odczyt Dashboardu bez wiersza nadal działa na fallbacku
rejestru.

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

### Mobile (~390×844)

1. Personalizacja: przewijanie listy działa normalnie.
2. Przeciąganie **tylko** za uchwyt; gest na treści nie blokuje scrolla.
3. Przyciski góra/dół działają.
4. Dashboard po zapisie pokazuje tę samą kolejność co lista (tylko widoczne karty).

### Klawiatura

1. Fokus na wierszu listy (Tab).
2. `ArrowDown` / `ArrowUp` zmienia pozycję; fokus podąża.
3. Przyciski góra/dół dostępne z klawiatury; stany disabled na krańcach.
4. `aria-live` ogłasza nową pozycję.

### Dwóch domowników

1. Użytkownik A ustawia kolejność A.
2. Użytkownik B (to samo gospodarstwo) widzi domyślną lub własną kolejność B.
3. Zmiana A nie wpływa na B.

### Błąd zapisu / regresja

1. Przy niedostępnej migracji/hostingu zapis pokazuje błąd; po powrocie
   poprzednie ustawienia (jeśli były) pozostają.
2. Ukrywanie/pokazywanie kart bez zmiany kolejności nadal działa.
3. Empty state „wszystkie ukryte” i link do personalizacji bez regresji.

## Testy automatyczne

```bash
npm run test:logic
npm run lint
npm run build
npx playwright test tests/e2e/dashboard-card-order.spec.ts
```

### Wynik CI (PR #179, commit `638b953`)

| Check | Wynik |
|---|---|
| App (lint, logic, build) | PASS |
| Database (pgTAP) | PASS |
| Database CLI 2.109.1 / 2.120.0 | PASS |
| E2E (local) | PASS — 106 passed, 3 skipped, 0 failed |
| Vercel Preview | PASS |

Nowy spec jest wpisany do `testMatch` w `playwright.config.ts`; bez tego
Playwright pomijał plik. Migracja `0027` jest aplikowana w efemerycznym
Supabase CI (potwierdzone w logu joba).

Pokryte scenariusze E2E:

- zmiana kolejności przyciskiem i trwałość po przeładowaniu,
- reset do domyślnej kolejności,
- klawiatura (strzałki) z przeniesieniem fokusu,
- ukrycie karty i powrót na zapamiętaną pozycję.

Oczekiwane unit:

- domyślna kolejność = rejestr,
- custom order steruje sekwencją widocznych kart,
- ukryte karty pamiętają pozycję,
- nowe klucze na końcu,
- usunięte klucze ignorowane,
- payload order zachowuje kolejność pierwszego wystąpienia.

## Zrzuty do PR

Dołączyć do opisu PR (desktop + mobile):

1. Dashboard przed zmianą kolejności,
2. Ustawienia / personalizacja w trakcie zmiany (uchwyt / przyciski),
3. Dashboard po zapisanej nowej kolejności.

Zrzuty wymagają zalogowanego konta na Preview (lub lokalnego Supabase
uruchomionego przez właściciela) po zastosowaniu migracji `0027` — agent nie
ma danych logowania ani nie może samodzielnie uruchamiać Dockera/Supabase.
Dlatego zrzuty wykonuje właściciel podczas ręcznego odbioru.
