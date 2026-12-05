# UI-05 — Personalizacja kolejności kart Dashboardu

## Decyzja

Rozszerzamy istniejącą personalizację Dashboardu (Faza 3) o **indywidualną
kolejność kart**. Użytkownik ustala kolejność w zakładce
„Personalizacja Dashboardu” w Ustawieniach — tym samym trybie, w którym
steruje widocznością. Poza tym trybem Dashboard nie pokazuje uchwytów ani
przycisków zmiany pozycji.

## Uzasadnienie zmiany schematu

Wymagania UI-05:

- kolejność jest preferencją **per użytkownik**, nie per gospodarstwo,
- ustawienia muszą przetrwać odświeżenie, ponowne logowanie i zmianę urządzenia,
- ukrycie karty **nie** kasuje jej pozycji,
- nowa karta w rejestrze pojawia się na końcu indywidualnej kolejności,
- usunięte klucze nie powodują błędów.

`visible_modules` przechowuje wyłącznie włączone karty, więc nie może
jednoczesnie trwale pamiętać pozycji kart ukrytych. Dlatego dodajemy osobną
kolumnę:

- migracja `20261205181200_profile_dashboard_module_order.sql` (timestamp po
  ostatniej migracji repozytorium, m.in. `20261126145354_weatherapi_rhythm.sql`)
- kolumna `profile_dashboard_preferences.module_order text[] not null default '{}'`
- pusta tablica = domyślna kolejność rejestru
- RLS bez zmian (nadal `profil_id = auth.uid()`)

Bez tej kolumny nie da się spełnić synchronizacji między urządzeniami ani
zachowania pozycji ukrytych kart. Nowej tabeli, relacji ani zależności npm
nie dodajemy.

## Model

| Pole | Znaczenie |
|---|---|
| `visible_modules` | które znane klucze są widoczne (bez zmian semantyki Fazy 3) |
| `module_order` | pełna kolejność znanych kluczy; `{}` = rejestr |

Odczyt (`src/lib/dashboard/dashboard-preferences.ts`):

1. `resolveDashboardModuleOrder` — puste/brak → rejestr; znane klucze zachowują
   relatywną kolejność; nieznane są ignorowane; nowe klucze z rejestru doklejane
   na końcu.
2. `resolveVisibleDashboardModules(visible, order?)` — filtr widoczności na
   uporządkowanej liście.
3. Ukrycie karty nie usuwa jej z `module_order`; ponowne włączenie wraca na
   zapamiętaną pozycję.

Wspólny loader (`src/lib/dashboard/dashboard-preferences-read.ts`) obsługuje
Dashboard i Ustawienia:

- zapytanie podstawowe pobiera oba pola i wystarcza jedno zapytanie na zdrowym
  wdrożeniu,
- fallback `visible_modules` uruchamia się tylko przy jednoznacznym błędzie
  braku kolumny (`42703`, `PGRST204`, komunikat o `module_order` + brak
  kolumny/schema cache),
- błędy RLS (`42501`), sesji i inne błędy bazy nie są maskowane jako brak
  kolumny; strony pokazują jawny komunikat błędu.

Zapis (`saveDashboardPreferences`):

- payload `modules` walidowany jak dotychczas (tylko znane stringi,
  deduplikacja z zachowaniem kolejności pierwszego wystąpienia),
- `resolveDashboardModuleOrderUpdate` rozstrzyga trzy przypadki:
  brak pola `module_order` (starszy klient) → zachowanie poprzedniej kolejności,
  jawny reset → `[]`, poprawna kolejność → zapis nowej sekwencji,
- brak pola nigdy nie jest traktowany jako reset,
- jeden atomowy `upsert`; przy zachowaniu kolejności klucz `module_order` nie
  trafia do payloadu, więc błąd zapisu nie nadpisuje wcześniejszych preferencji
  ani nie tworzy częściowego zapisu.

## UX

- Lista personalizacji: uchwyt drag (pointer events, `touch-none` tylko na
  uchwycie), przyciski góra/dół, klawisze strzałek na wierszu.
- Drag obsługuje wyłącznie główny wskaźnik (`event.isPrimary`), ma próg
  rozpoczęcia (6 px), obsługę `lostpointercapture`/`pointercancel` oraz Escape
  przywracający kolejność sprzed gestu. Chromium gubi implicit pointer capture
  przy przenoszeniu wiersza w DOM — przy wciśniętym wskaźniku gest jest
  kontynuowany (window listeners + ponowne przechwycenie), a utrata capture
  przy zwolnionym wskaźniku anuluje gest i przywraca kolejność sprzed przeciągania.
  Minimalny ruch nie zmienia kolejności.
- Komunikat `aria-live` po zmianie pozycji i po anulowaniu gestu.
- Semantyka dostępności: `aria-posinset`/`aria-setsize`/`aria-keyshortcuts`
  zamiast przestarzałego `aria-grabbed`.
- „Przywróć domyślną kolejność” resetuje stan lokalny; zapis utrwala `[]`.
- Brak nowych bibliotek DnD — wystarczają istniejące React + Phosphor.
- PL/EN w lokalnym słowniku; `motion-reduce` na podświetleniu przeciągania.

## Poza zakresem

- zmiana rozmiarów kart i swobodne rozmieszczanie na siatce,
- edit-mode bezpośrednio na Dashboardzie,
- preferencje per gospodarstwo,
- ingerencja w listę zakupów / dolny pasek nawigacji,
- nowe zależności npm,
- **auto-scroll listy podczas przeciągania** — świadomie odłożony do oceny po
  testach mobilnych (backlog w `decision-log.md`). Przewijanie strony palcem
  poza uchwytem pozostaje normalne.
- **zapis preferencji przez dezaktywowany profil z ważną sesją** — osobne
  zagadnienie bezpieczeństwa w backlogu; RLS nadal sprawdza tylko
  `profil_id = auth.uid()`. Nie zmieniamy tego w UI-05.

## Migracja i środowiska

Migracja `20261205181200_profile_dashboard_module_order.sql` jest wymagana
przed wdrożeniem aplikacji na Preview/Production: najpierw migracja, potem kod.
Bez kolumny odczyt działa na fallbacku widoczności, ale zapis nowej kolejności
zwraca kontrolowany błąd. Wdrożenie na hosted Supabase to osobny krok
właściciela; bez `db push --include-all`.

## Testy

- unit: `tests/unit/dashboard-preferences.test.ts` (w tym loader odczytu),
  `tests/unit/dashboard-module-registry.test.ts`
- pgTAP: `supabase/tests/20261205_profile_dashboard_module_order.test.sql`
- E2E: `tests/e2e/dashboard-card-order.spec.ts`
- regresja istniejącej widoczności i widgetów bez zmian kontraktu kart
