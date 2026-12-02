# Hauso — wdrożenie zaakceptowanego logo

Zakres zatwierdzony przez właściciela 2026-12-02: „Wspólna przestrzeń”,
A „Subtelniejszy”, napis „hauso” Constantia, wariant 3. Baza brancha:
`3146596570f496200bcc99ff895ec23cdcee9532`, aktualny `origin/main` po scalonym
[PR #175](https://github.com/qdominik/HomeBack.app/pull/175).
Odbiór właścicielski dotyczy Preview; bez merge, tagu i ręcznych zmian Production.
#174 pozostaje w backlogu.

## Materiały i zachowanie geometrii

Oryginały: `C:\Users\qdomi\Desktop\Homeback.app\design\hauso-logo\rytm-cztery\`.
W `source/` zachowano niezmienione pliki:

| Plik | SHA-256 |
| --- | --- |
| `a-kroje-pisma.png` | `06fdb8e2b8aba473b7f017e3d9c3296805ab70f0b81190f04cd79abb280de066` |
| `a-kroje-pisma.svg` | `ccee932b89dbf0c69c58cf25e8d15d9277348c372ec1e234b284304da684ab3f` |
| `hauso-do-akceptacji.svg` | `69b418dd1d5281f882d07ce1bedb212c4ea85810d479e3f13e4972f2ccff92ea` |
| `hauso-do-akceptacji.png` | `2084b92343b4ebd5221ce7cc755267f71f90c0e70c46fd381dd83e7c9aabccb8` |

Osobny eksport odpowiada trzeciej pozycji planszy, a dwie ścieżki symbolu
są identyczne w obu SVG. Nie korzystamy z późniejszych eksperymentów grubości,
linii pomocniczych ani przesunięcia symbolu. Nie brakowało samodzielnego eksportu.

PNG 1392×400 zawiera cały napis wyrenderowany w zaakceptowanym kroju.
Eksport aplikacji usuwa wyłącznie przezroczyste marginesy: prostokąt
`left=59, top=93, width=1043, height=239`, z 4 px zapasu do obwiedni alfa.
Porównanie RGBA tego wycinka z eksportem aplikacji daje identyczne piksele.
Nie zmieniono proporcji, liter, symbolu ani odstępu między nimi. Maska alfa
pozwala przyjąć `--foreground` z istniejącej palety, również podczas płynnego
przejścia wieczornego. Rozmiar eksportu znacznie przekracza maksymalny rozmiar
256 CSS px (także przy DPR 3). Proporcje są zarezerwowane w CSS przed pobraniem
obrazu; maska nie wpływa na układ po załadowaniu.

Symbol SVG kopiuje obie ścieżki bez zmian; kwadratowe pole `28 28 200 200`
obejmuje wszystkie zaokrąglenia. Ikony korzystają z tych samych ścieżek,
na nieprzezroczystym tle `--ink-900` z wypełnieniem `--mist-100`:
favicon ICO 16/32/48 px, Apple 180 px, ikona aplikacji 512 px.
Istniejąca aplikacja nie ma manifestu ani service workera; nie dodajemy PWA.

Odtworzenie zasobów: `node scripts/generate-hauso-icons.mjs` po `npm ci`.
Skrypt korzysta z istniejącego `sharp` w drzewie Next, bez nowych zależności.

## Typografia i licencja

Inter oraz Fraunces i ich konfiguracja pozostają bez zmian. Constantia występuje
wyłącznie w gotowej grafice całego słowa. Nie dołączamy TTF/OTF/WOFF, nie
konwertujemy fontu i nie serwujemy go klientom. Źródłowy SVG zachowuje odniesienie
do lokalnej Constantii i służy wyłącznie dokumentacji; aplikacja go nie renderuje.

[Microsoft Font FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
dopuszcza tworzenie logo oraz używanie w aplikacji grafiki całego słowa przy
zwykłej licencji Windows, z zastrzeżeniem oprogramowania ograniczonego do użytku
domowego, uczniowskiego lub niekomercyjnego. Ta sama strona nie daje prawa do
dystrybucji fontu ani self-hostingu/konwersji do webfontu.
[Strona Constantii](https://learn.microsoft.com/en-us/typography/font-list/constantia)
wskazuje Microsoft jako właściciela i osobne licencje rozszerzone przez Tiro lub
Monotype. Sprawdzono 2026-12-02. Używamy dostarczonego eksportu graficznego;
ewentualna przyszła dystrybucja fontu wymaga oddzielnej licencji.

## Miejsca wymiany i dostępność

- `BrandLogo`: jeden dostępny obraz z nazwą `Hauso` z lokalnego słownika;
  pełny znak, symbol i wariant responsywny.
- Nagłówek wspólny dla aplikacji i auth: symbol 48 px poniżej 640 px,
  pełny znak 208 px na tablecie i 256 px od 1024 px. Link nadal prowadzi do
  `/dashboard`, zamyka menu i zachowuje wskaźnik fokusu oraz obszar dotykowy.
- Logowanie, wszystkie stany rejestracji oraz przyjęcie zaproszenia: pełny
  znak 176/208 px. Widoczna nazwa w stanie rejestracji zaproszenia: Hauso.
- Tytuł karty przeglądarki i dostępna nazwa marki w PL/EN: Hauso.
- `favicon.ico`, `icon.png`, `apple-icon.png`: zastąpione; stare, nieużywane
  grafiki HomeBack usunięte z `public/brand`.
- Tryb wymuszonych kolorów używa `CanvasText`, zachowując maskę.

MVP: zmiana prezentacji istniejącej marki, bez nowych modułów, tras i zależności.
Baza danych, RLS, uprawnienia, konfiguracja uwierzytelniania, domeny, e-maile,
cookie i identyfikatory usług pozostają poza zmianą. Zastane szablony/konfiguracja
wiadomości oraz historyczna dokumentacja HomeBack nie są globalnie zamieniane.
Nie wysyłano wiadomości testowych.

## Weryfikacja

Node 24.18.0 / npm 11.16.0: czyste `npm ci` (audit 0), `check:env -- --example`,
`test:logic` (12 + 416 + 38, fail 0), lint i jawny `tsc --noEmit`: PASS.
Build: PASS. Źródłowe ścieżki symbolu i piksele wycinka PNG sprawdzone bez
rysowania zastępczych kształtów. Zaktualizowano istniejące asercje dostępnych nazw
w testach nawigacji i zaproszeń, zachowując pozostałe asercje.

Pierwsze pełne CI ujawniło założenie testu nawigacji gościa: kliknięcie tytułu
logowania miało oznaczać kliknięcie poza menu. Po zmniejszeniu pionowego miejsca
zajmowanego przez logo ten punkt jest przykryty otwartym menu (log Playwright:
link „Ustawienia” przechwytuje wskaźnik). Test klika teraz lewy margines `main`,
po jawnym potwierdzeniu widoczności menu, i nadal wymaga jego zamknięcia.
Nie używa `force`, zwiększonego timeoutu, skip ani zmiany zachowania aplikacji.

Wyniki rzeczywistego Preview, pełne SHA, warianty i zrzuty oraz link do pełnego CI
publikowanego headu są dołączane do draft PR. Sam lokalny build nie stanowi
potwierdzenia tych kontroli. Odbiór właścicielski pozostaje wymagany.
