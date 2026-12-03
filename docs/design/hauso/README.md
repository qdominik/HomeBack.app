# Hauso — wariant właściciela „1 · Subtelnie cieńszy”

Autorytatywna decyzja właściciela z 2026-12-02 zastępuje wcześniejszy Wzorzec.
Źródło: `C:\Users\qdomi\Desktop\Homeback.app\design\hauso-logo\rytm-cztery\wlasciciel-cienszy-1.svg`.
Napis pozostaje „hauso”, Constantia, wariant 3. Układ całego znaku, proporcje,
położenie obu ramion oraz odstęp symbol–napis pochodzą z tego samego SVG.

PR #176 pozostaje draftem do końcowego odbioru koloru przez właściciela.
Wcześniejsze akceptacje kształtu, proporcji i typografii pozostają ważne.
Bez merge, tagu i ręcznych zmian Production. #174 pozostaje w backlogu.
Baza brancha `3146596570f496200bcc99ff895ec23cdcee9532` zawiera scalony PR #175.
Head zaakceptowanego kształtu i typografii: `1e6f7ae78b30f9d124631df97081964255fa593c`.

## Jednoznaczne źródła

W `source/approved-assets.json` zapisano nazwy, sumy SHA-256, wymiary, położenie
napisu i wersje renderera. Plik właściciela jest przechowywany bajt w bajt;
`.gitattributes` zapobiega konwersji jego końców linii.

| Materiał | SHA-256 | Rola |
| --- | --- | --- |
| `source/wlasciciel-cienszy-1.svg` | `d05f37f263dac7ce0ff20fdbd987547c34ab84eea640abfd22e3952ee498d761` | Autorytatywna geometria i układ |
| `source/wlasciciel-cienszy-1-reference.png` | `f5e4e24636cc8b3e0c40bf48435744d894ee505b3e03dc30d14aff69f8b7f1b7` | Referencyjny render całego źródłowego SVG, 4× |
| `source/hauso-wordmark-constantia.png` | `0d2e40ddcf17b3020dddd789f00a6448965c02d025b7ca44a227b7d99755f127` | Zamrożona grafika całego słowa, bez zależności od fontu przy regeneracji |

Referencyjny render i grafika słowa zostały przygotowane z powyższego SVG na
Windows, z lokalną Constantią Regular. Zachowano `font-size:142px`,
`letter-spacing:-2.84px`, transformację napisu
`matrix(1,0,0,1,205.525547,130.658103)` i pozycje źródłowe. Fontu nie kopiujemy do
repozytorium. Jego lokalny SHA-256 zapisano w manifeście wyłącznie jako informację
odtwarzania etapu przygotowania grafiki. Regeneracja eksportów nie wymaga fontu.

Generator kopiuje dokładne `d` i obie macierze `transform` z wybranego SVG.
Nie zastępuje drugiego ramienia domyślną rotacją ani nie oblicza cieńszych krzywych.
Pełne logo składa we współrzędnych źródła 620×180, w skali 4×. Piksele RGBA całego
słowa są kopiowane bez ponownego próbkowania. Złożenie jest porównywane piksel
w piksel z renderem referencyjnym przed eksportem.

Usunięto jedynie przezroczysty margines: `left=274, top=88, width=1958,
height=447`, z 4 px zapasu. CSS rezerwuje proporcje `1958/447`. Sam symbol ma
kwadratowe pole `59 8 140 140`; zmiana pola nie zmienia jego geometrii.
Kolor pełnego logo i symbolu w aplikacji pochodzi z istniejącej roli
`--primary-graphic`: `--green-700` na jasnych powierzchniach, `--mint-300` na
ciemnych. W automatycznym przejściu wieczornym istniejący resolver dobiera
chromatyczny odcień zieleni, utrzymując kontrast co najmniej 3:1 na powierzchniach
aplikacji. Logo nie używa neutralnej roli `--foreground`; globalne kolory tekstu
pozostają bez zmian. Wymuszone kolory nadal używają `CanvasText`.
Akceptacja geometrii, proporcji i Constantii pozostaje ważna; korekta koloru po
headzie `1e6f7ae78b30f9d124631df97081964255fa593c` ich nie zmienia.
Inter/Fraunces interfejsu pozostają bez zmian.

## Eksporty i odtwarzalność

Aktualne sumy wszystkich eksportów: [exports.sha256](exports.sha256).

| Eksport | Wymiary | Kształt tła / alfa |
| --- | --- | --- |
| `public/brand/hauso-logo.png` | 1958×447 | Przezroczyste tło, cały znak |
| `public/brand/hauso-symbol.svg` | viewBox 59 8 140 140 | Przezroczyste tło, ścieżki właściciela |
| `src/app/favicon.ico` | wpisy 16/32/48 px | Zaokrąglona ciemna płytka, przezroczyste narożniki |
| `src/app/icon.png` | 512×512 | Zaokrąglona ciemna płytka, przezroczyste narożniki |
| `src/app/apple-icon.png` | 180×180 | Pełny nieprzezroczysty kwadrat, bez wstępnego zaokrąglania |

Ikony używają wartości istniejących tokenów `--ink-900` (#1e382e) i `--mist-100`
(#f3f4e8). Generator jawnie sprawdza alfa=255 dla każdego z 32 400 pikseli ikony
Apple. Aplikacja nie ma manifestu ani service workera; nie dodajemy PWA.

Po czystym `npm ci`, na Node 24.18.0 / npm 11.16.0:

```text
node scripts/generate-hauso-icons.mjs
node scripts/generate-hauso-icons.mjs --check
```

Renderer jest rozwiązywany przez `createRequire` z pakietu Next, który deklaruje
`sharp`, zamiast polegania na hoistingu zależności przechodniej. Lockfile pinuje
sharp 0.35.5, vips 8.18.7 i rsvg 2.63.2; generator sprawdza te wersje. Nie dodano
zależności. `--check` nie zapisuje plików: sprawdza źródła, zgodność z referencją,
alfa Apple i identyczność bajtów każdego eksportu i pliku sum. CI uruchamia ten
sam check na Linux po czystym `npm ci`. Ponowne lokalne generowanie daje te same
sumy kontrolne. Nie ma renderowania tekstu/fontów podczas tej regeneracji.

## Preload i dostępność

Logo nie ma jawnego preloadu. Maski CSS pobierają używany wariant; mobilny
dashboard nie pobiera nieużywanego pełnego znaku. Usunięto preload zarówno
z komponentu, jak i z root layout, aby uniknąć dwóch żądań tego samego zasobu
w trybach pobierania obrazu i maski. Preview sprawdza odwołania DOM i żądania
sieciowe, również po nawigacji. Rozmiary CSS są rezerwowane przed pobraniem maski.
Komponent zachowuje rolę obrazu i nazwę `Hauso`;
link nagłówka prowadzi do `/dashboard`, ma obszar dotykowy i widoczny fokus.
Wymuszone kolory używają `CanvasText`, zachowując maskę.

Pełny znak: logowanie, wszystkie stany rejestracji, przyjęcie zaproszenia i większy
nagłówek. Poniżej 640 px nagłówek używa symbolu 48 px; na tablecie pełnego znaku
208 px, od 1024 px — 256 px. Formularze używają pełnego znaku 176/208 px.

## Typografia i prawa

Constantia dotyczy wyłącznie gotowej grafiki całego słowa. Nie dołączamy ani nie
serwujemy TTF/OTF/WOFF. [Microsoft Font FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
dopuszcza logo i grafikę całego słowa w aplikacji przy zwykłej licencji Windows,
z zastrzeżeniem oprogramowania ograniczonego do użytku domowego, uczniowskiego
lub niekomercyjnego. Self-hosting lub dystrybucja fontu wymaga oddzielnych praw.
[Strona Constantii](https://learn.microsoft.com/en-us/typography/font-list/constantia)
wskazuje Microsoft jako właściciela i osobne licencje rozszerzone przez Tiro lub
Monotype. Źródłowy SVG z tekstem służy dokumentacji; aplikacja go nie renderuje.

## Historia — poprzedni Wzorzec

`source/a-kroje-pisma.svg/png` i `source/hauso-do-akceptacji.svg/png` pozostają
wyłącznie materiałem historycznym wcześniejszego Wzorca z commitów `3864f48`
i `b10686f`. Nie są wejściem aktualnego generatora. Podobnie wiersz „Wzorzec ·
poprawki właściciela” z planszy `wlasciciel-dwie-wersje.png` jest historycznym
punktem porównania, a nie obecnie wybranym symbolem.

Poprzednie 54 zrzuty PR dotyczą starego symbolu. Ich opisy viewportów nie
zapisywały kompletnego zestawu SHA/URL/viewport/innerWidth/DPR; część obrazów
ma szerokości 375/804/1424 piksele. Nie stanowią dowodu odbioru bieżącego wariantu.
Zachowujemy je jako historię i oznaczamy erratą w PR. Nowa macierz obejmuje
logowanie i zalogowany dashboard: 390/820/1440 CSS px × jasny/wieczorny/ciemny.
Każda próba ma osobny zapis rzeczywistego URL, SHA, żądanego viewportu,
`window.innerWidth`, `window.innerHeight`, `devicePixelRatio` oraz wymiary obrazu.

## Zakres i uwagi poza logo

Bez zmian bazy, RLS, uprawnień, domen, adresów e-mail, cookie, identyfikatorów
usług i konfiguracji logowania. Pełny rebranding wiadomości i identyfikatorów
pozostaje osobnym zadaniem; #174 nie jest realizowane. Zastane ostrzeżenia lintu
w referencjach UI01/UI02 oraz szersze uwagi do układu, pogody i nawigacji zapisujemy
jako backlog, nie zmieniamy tych mechanizmów przy poprawce logo.

Ocena Team B zmian `mobile-navigation.spec.ts` i `roles-invites.spec.ts`: PASS,
statyczne porównanie headu `b10686f` z bazą. Zachowano asercje (127→128 i 37→37),
bez nowych force/skip/timeoutów. Pełny wynik i ograniczenia są w tabeli odpowiedzi
PR. Po publikacji nowego headu wymagane są pełne CI i ponowne review C.
