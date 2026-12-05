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

- migracja `0027_profile_dashboard_module_order.sql`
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

Zapis (`saveDashboardPreferences`):

- payload `modules` + `module_order` walidowany jak dotychczas (tylko znane
  stringi, deduplikacja z zachowaniem kolejności pierwszego wystąpienia),
- domyślna kolejność zapisywana jako `[]`, żeby nie „przyklejać” snapshotu
  rejestru na zawsze,
- jeden atomowy `upsert` widoczności i kolejności — błąd zapisu nie nadpisuje
  wcześniejszych preferencji.

## UX

- Lista personalizacji: uchwyt drag (pointer events, `touch-none` tylko na
  uchwycie), przyciski góra/dół, klawisze strzałek na wierszu.
- Komunikat `aria-live` po zmianie pozycji.
- „Przywróć domyślną kolejność” resetuje stan lokalny; zapis utrwala `[]`.
- Brak nowych bibliotek DnD — wystarczają istniejące React + Phosphor.
- PL/EN w lokalnym słowniku; `motion-reduce` na podświetleniu przeciągania.

## Poza zakresem

- zmiana rozmiarów kart i swobodne rozmieszczanie na siatce,
- edit-mode bezpośrednio na Dashboardzie,
- preferencje per gospodarstwo,
- ingerencja w listę zakupów / dolny pasek nawigacji,
- nowe zależności npm.

## Migracja i środowiska

Migracja `0027` jest wymagana przed Preview/Production. Bez niej odczyt
kolejności nie jest możliwy (kolumna nie istnieje) — wdrożenie migracji na
hosted Supabase to osobny krok właściciela, jak przy `0022`.

## Testy

- unit: `tests/unit/dashboard-preferences.test.ts`,
  `tests/unit/dashboard-module-registry.test.ts`
- E2E: `tests/e2e/dashboard-card-order.spec.ts`
- regresja istniejącej widoczności i widgetów bez zmian kontraktu kart
