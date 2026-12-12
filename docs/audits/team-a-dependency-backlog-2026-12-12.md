# Hauso • przegląd zależności Team A • 12 grudnia 2026

## A. Wnioski

Przeanalizowano 11 pierwotnych PR-ów i przygotowano 5 nowych. **Cztery aktualizacje są gotowe do niezależnego review** w kolejności [#182 React](https://github.com/qdominik/HomeBack.app/pull/182), [#183 Nodemailer](https://github.com/qdominik/HomeBack.app/pull/183), [#184 Tailwind](https://github.com/qdominik/HomeBack.app/pull/184), [#185 Playwright](https://github.com/qdominik/HomeBack.app/pull/185). Osobny draft [#181](https://github.com/qdominik/HomeBack.app/pull/181) czeka na decyzję o polityce. Zastąpiono 6 pierwotnych PR-ów, 4 są zablokowane w 3 grupach (Supabase JS, CLI i ESLint), 1 rekomendujemy zamknąć (#128). Żadnego PR nie zamknięto ani nie zatwierdzono.

**Bezpieczeństwo.** 0 znanych podatności z npm audit na main i w integracji. Wyłącznie w historycznych lockach #104 i #152 wykryto odpowiednio 19 i 1 identyfikator GHSA. Oddzielny problem sesji w #153 po awarii sieci potwierdzono testami SSR. Nie aktualizować SDK przed korektą obsługi błędów wylogowania.

**Test integracyjny** na 415442f przeszedł z jednym niestabilnym testem menu. Szczegóły w D i E. Dwa lokalne problemy na Windows dotyczą Storage i uprawnień do przygotowania danych zaproszeń. Nie zmieniano wspólnego schematu, uprawnień, konfiguracji usług ani wolumenów.

Podstawa [main a8163fe](https://github.com/qdominik/HomeBack.app/commit/a8163fe4e36c0dc4c6a2500d21b796187ed9d829), po [#179](https://github.com/qdominik/HomeBack.app/pull/179). Lokalny main 5714a9a pominięto. Oddzielne worktree od origin/main. [#177](https://github.com/qdominik/HomeBack.app/pull/177) i [#180](https://github.com/qdominik/HomeBack.app/pull/180) pozostają poza zakresem. Sprawdzono otwarte PR-y, opisy, rozmowy, reviews, komentarze liniowe, GitHub compare, logi Actions i ponownie PR-y utworzone od 12 XII. Brak innych nowych technicznych propozycji poza pracą tego audytu. Bez merge, tagów, zmiany polityki na main, operacji na hosted DB ani wdrożenia produkcyjnego. Publikacja gałęzi uruchamia automatyczne kontrole i może tworzyć Preview.

## B. Rejestr pierwotnych PR-ów

Numery prowadzą do dyskusji i szczegółów kontroli. V oznacza jedynie statusy Vercel na badanym SHA, bez kompletu trzech jobów CI. Liczba po SHA to liczba commitów zaległości względem main. Każdy PR miał jeden własny commit. Tylko [#104](https://github.com/qdominik/HomeBack.app/pull/104) miał konflikty tekstowe i review COMMENTED. Bez niezależnej akceptacji. W dziesięciu PR-ach bota powtarza się problem etykiety, a w [#149](https://github.com/qdominik/HomeBack.app/pull/149), [#153](https://github.com/qdominik/HomeBack.app/pull/153), [#155](https://github.com/qdominik/HomeBack.app/pull/155) również błąd aktualizacji bota.

| Pierwotny PR | Zakres | Wersja aktualna | Wersja proponowana | Nowy PR | CI na pierwotnym SHA | Ryzyko | Status | Rekomendacja |
|---|---|---|---|---|---|---|---|---|
| [#169](https://github.com/qdominik/HomeBack.app/pull/169) | React i typy | 19.3.0 | 19.3.1 + 19.3.3 | [#182](https://github.com/qdominik/HomeBack.app/pull/182) | d8f6dda −23 V | średnie | SUPERSEDED | Jedna para z DOM |
| [#137](https://github.com/qdominik/HomeBack.app/pull/137) | React DOM | 19.3.0 | 19.3.1 | [#182](https://github.com/qdominik/HomeBack.app/pull/182) | e4956ca −23 [3 błędy](https://github.com/qdominik/HomeBack.app/actions/runs/46932776886) | wysokie | SUPERSEDED | Samodzielnie ERESOLVE |
| [#155](https://github.com/qdominik/HomeBack.app/pull/155) | Tailwind | 4.3.3 | 4.3.5 | [#184](https://github.com/qdominik/HomeBack.app/pull/184) | b0b6cc5 −43 [3/3](https://github.com/qdominik/HomeBack.app/actions/runs/46264376360) | średnie | SUPERSEDED | Jeden lock z pluginem |
| [#154](https://github.com/qdominik/HomeBack.app/pull/154) | plugin PostCSS | 4.3.3 | 4.3.5 | [#184](https://github.com/qdominik/HomeBack.app/pull/184) | 5d7b236 −23 V | średnie | SUPERSEDED | Jak [#155](https://github.com/qdominik/HomeBack.app/pull/155) |
| [#153](https://github.com/qdominik/HomeBack.app/pull/153) | Supabase JS | 2.117.3 | 2.119.2 | test 9a67b5a | 3d0e460 −43 [3/3](https://github.com/qdominik/HomeBack.app/actions/runs/46264363417) | wysokie | BLOCKED | Obsłużyć błąd logout |
| [#151](https://github.com/qdominik/HomeBack.app/pull/151) | Nodemailer | 10.2.1 | 10.6.1 | [#183](https://github.com/qdominik/HomeBack.app/pull/183) | 2ca8d94 −23 V | średnie | SUPERSEDED | Uwzględnić poprawki SMTP |
| [#149](https://github.com/qdominik/HomeBack.app/pull/149) | Playwright | 1.63.0 | 1.65.1 | [#185](https://github.com/qdominik/HomeBack.app/pull/185) | f052f91 −43 [2/3](https://github.com/qdominik/HomeBack.app/actions/runs/46264364957) | średnie | SUPERSEDED | Sprawdzić zaproszenia i artefakty |
| [#150](https://github.com/qdominik/HomeBack.app/pull/150) | CLI | 2.120.0 | 3.4.0 | test f135597 | 2e9d82d −23 V | wysokie | BLOCKED | Osobny cykl migracyjny |
| [#128](https://github.com/qdominik/HomeBack.app/pull/128) | typy Node | 24.19.2 | 26.6.11 | — | af4c667 −43 [3/3](https://github.com/qdominik/HomeBack.app/actions/runs/46264368652) | średnie | RECOMMEND CLOSE | Zostawić 24.x |
| [#152](https://github.com/qdominik/HomeBack.app/pull/152) | ESLint | 9.39.4 | 10.16.0 | — | 9e68be5 −23 V | wysokie | BLOCKED | Poczekać na peer support |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) | ESLint + Next | 9.39.4 | 10.12.0 | — | 8052054 −110 [3/3](https://github.com/qdominik/HomeBack.app/actions/runs/38408733734) | wysokie | BLOCKED | Nie przenosić starego locka |

SUPERSEDED oznacza przygotowanie zamiennika. Zamknięcie dopiero po decyzji właściciela. W każdym zastąpionym PR dodano komentarz z odsyłaczem.

## C. Macierz zgodności i audyt

| Element | main → propozycja | Uzasadnienie i ograniczenia |
|---|---|---|
| Node i npm | 24.18.0 / 11.16.0 bez zmiany | Domyślna powłoka Windows 26.13.1 / 12.0.2. Testy w osobnym prefiksie z engines. Node CI z .nvmrc, Ubuntu 24.04, checkout i setup-node v7 |
| Next, eslint-config-next, TS | 16.4.6, 16.4.6, 5.9.3 bez zmian | Turbopack. Next peer React i DOM ^19 oraz Playwright ^1.51.1. Zachowano lokalny adapter glob |
| React, DOM, typy | 19.3.0 × 4 → 19.3.1, 19.3.1, 19.3.3, 19.3.0 | Stabilne wg npm. DOM peer ^19.3.1, typy DOM peer @types/react ^19.3.0. [Transport RSC](https://github.com/react/react/releases/tag/v19.3.1) |
| Tailwind i plugin | 4.3.3 → 4.3.5 | PostCSS 8.5.25 obok prywatnej kopii Next 8.5.23. Zostają oba. [4.3.4](https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.4), [4.3.5](https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.5) |
| Nodemailer | 10.2.1 → 10.6.6 | Node ≥20, poprawki odmów SMTP |
| Playwright | 1.63.0 → 1.66.0 | Node ≥20, zmiana binariów. [Wydania](https://playwright.dev/docs/release-notes) |
| Supabase, ESLint i typy Node | Pozostają na main | Wersje i eksperymenty w B, F, G, H poniżej |

**Audyt main.** npm audit i npm audit --omit=dev zwróciły 0 na 12 XII. GitHub API potwierdziło 0 otwartych alertów Dependabota. Pełny raport npm obejmuje 459 zależności z opcjonalnymi platformami. Nie wykryto nowej pilnej podatności wymagającej odrębnej decyzji. Wynik dotyczy znanych advisory i nie obejmuje automatycznie kodu wbudowanego w framework. Historia podatnych locków [#104](https://github.com/qdominik/HomeBack.app/pull/104) i [#152](https://github.com/qdominik/HomeBack.app/pull/152) jest rozliczona osobno w H.

[GHSA-xqc2-xf4c-x3h3](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3) (CVE-2026-126187, krytyczna) i [GHSA-h3gv-c5rc-p453](https://github.com/react/react/security/advisories/GHSA-h3gv-c5rc-p453) (CVE-2026-130165, wysoka) dotyczą transportu react-server-dom-{webpack,turbopack,parcel}. Metadane GitHub obejmują 19.3.0, poprawka 19.3.1. Brak osobnych pakietów RSC w locku. Ścieżka Hauso to App Router → next/dist/compiled → RSC. Aplikacja używa Server Actions. [Next RCE](https://github.com/vercel/next.js/security/advisories/GHSA-673q-mjm6-r5xr) i [DoS](https://github.com/vercel/next.js/security/advisories/GHSA-p3m5-59mp-jv5r) obejmują 16.0.0–16.4.0, poprawione w 16.4.1. Main ma 16.4.6. Nie przypisujemy tych CVE samemu react@19.3.0 ani nie uznajemy podmiany React za naprawę wbudowanego serwera.

Jedyny override przekierowuje fast-glob w @next/eslint-plugin-next do tools/next-eslint-glob. Nie przywracać starego override minimatch. Zidentyfikowano 15 nazw z wieloma wersjami, m.in. narzędzia WASM, eslint-visitor-keys, globals, ignore, minimatch 3/11, brace-expansion 1/5, balanced-match 1/4, semver 6/7, debug 3/4, json5 1/2 i PostCSS. Różne wersje major, piny frameworka i opcjonalne warianty binarne uzasadniają ostrożność. Nie wymuszać deduplikacji. Próba npm dedupe --dry-run proponuje usunięcie jednej kopii i zmianę siedmiu wpisów, w tym obniżenie głównego PostCSS z 8.5.25 do 8.5.23. Nie zastosowano. Jedyny wpis hasInstallScript to unrs-resolver 1.12.2, npm 11 ostrzega o braku allowScripts. Bez zmiany polityki instalacji.

## D. Macierz dowodów

**Baseline** [CI main](https://github.com/qdominik/HomeBack.app/actions/runs/47562150601). Lokalnie npm ci 365 pakietów, npm run check:env -- --example, node scripts/generate-hauso-icons.mjs --check, npm run lint (0 błędów, 3 ostrzeżenia opisane w H), tsc --noEmit, npm run test:logic 12 + 433 + 38 bez pominięć, npm run build, supabase test db --local 24 pliki / 1149 asercji wraz z RLS. Lokalny rejestr migracji odbiega od main, dlatego rozstrzygające są jednorazowe bazy CI. Ostrzeżenia NO_COLOR/FORCE_COLOR i automatyczny dopisek next dev w AGENTS.md poza zakresem zmian.

**Dodatkowe lokalne przebiegi.** Chromium Windows, next dev, jeden worker bez retry, taka sama konfiguracja lokalnego Supabase dla obu wersji. Na 1.63.0 było 111 PASS, 2 FAIL, 3 skip w 8,9 min. Osobny test wyłączonych zaproszeń PASS (3,2 s). Na 1.66.0 (e76a501) było również 111 PASS, 2 FAIL, 3 skip w 6,6 min. Bez ponowień w obu głównych przebiegach. Osobny test wyłączonych zaproszeń po aktualizacji zweryfikowano w CI. Oba lokalne ślady porażki na 1.66 przeszły przez zmieniony sanitizer. Każde wyjściowe archiwum zawierało pięć plików wyłącznie trace i network. Nie publikowano lokalnych śladów.

1. Podgląd JPEG po dodaniu z nagłówka nie pojawił się w ciągu 10 s. Powtórka również FAIL. UI zgłosiło błąd uploadu. W logach lokalnego Storage dwa POST 500 z SQLSTATE 42P10 przy ON CONFLICT na objects. Lokalny obraz 1.68.1 odbiega od obu badanych CLI. W schemacie są warunkowe indeksy po bucket_id i name oraz unikalność z version. Zweryfikować zgodność obrazu ze schematem na kopii. Nie zmieniano indeksów ani danych użytkownika.
2. Setup wygaśnięcia zaproszenia początkowo bez E2E_LOCAL_SUPABASE_SERVICE_ROLE_KEY. Powtórka z lokalnym kluczem ujawniła 42501 na household_invitation. Wymagany GRANT jest częścią workflow wyłącznie na jednorazowej bazie. Nie nadawano uprawnień na wspólnej instancji. Obie ścieżki przechodzą w CI main.
3. Wcześniejszą próbę E2E na produkcyjnym buildzie lokalnym przerwano. Timeout podczas logowania i brak generatora QA, który isQaTestDataEnvironment ukrywa w trybie production. Wynik nie służy do porównania wersji. Sam build oraz sesja w próbie wizualnej działały.

### Przebiegi Actions i rejestr nowych PR-ów

| PR lub próba | SHA | App / pgTAP | Chromium PASS / FAIL / skip | Retry / flaky | Czas głównej serii | Wyłączone zaproszenia | Ocena |
|---|---|---|---|---|---|---|---|
| [main](https://github.com/qdominik/HomeBack.app/actions/runs/47562150601) | a8163fe | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 6,7 min | PASS | Punkt odniesienia |
| [#181](https://github.com/qdominik/HomeBack.app/actions/runs/48956787579) | a0a7491 | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 6,6 min | PASS | REQUIRES OWNER DECISION |
| [#182](https://github.com/qdominik/HomeBack.app/actions/runs/48956919391) | 524f1aa | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 7,6 min | PASS | READY FOR INDEPENDENT REVIEW po powtórzeniu joba |
| [#183](https://github.com/qdominik/HomeBack.app/actions/runs/48956929545) | cbaca20 | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 10,2 min | PASS | READY FOR INDEPENDENT REVIEW |
| [#184](https://github.com/qdominik/HomeBack.app/actions/runs/48956935787) | bd08dbf | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 8,0 min | PASS | READY FOR INDEPENDENT REVIEW |
| [#185, pierwszy lock](https://github.com/qdominik/HomeBack.app/actions/runs/48956965725) | d693468 | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 6,0 min | PASS | Wykryto błąd redakcji po porażce |
| [#185, poprawka](https://github.com/qdominik/HomeBack.app/actions/runs/48958008196) | e76a501 | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 6,3 min | PASS | READY FOR INDEPENDENT REVIEW |
| [B, test gałęzi](https://github.com/qdominik/HomeBack.app/actions/runs/48957404717) | 9a67b5a | PASS / 1149 | 113 / 0 / 3 | 0 / 0 | 6,8 min | PASS | BLOCKED poza zwykłym scenariuszem |
| [F, próba 1](https://github.com/qdominik/HomeBack.app/actions/runs/48957419976/attempts/1) | f135597 | PASS / 1149 | 112 / 1 / 3 | 1 / 0 | 6,5 min | pominięty po błędzie | BLOCKED |
| [F, próba 2](https://github.com/qdominik/HomeBack.app/actions/runs/48957419976/attempts/2) | f135597 | PASS / 1149 z próby 1 | 113 / 0 / 3 | 0 / 0 | 7,2 min | PASS | BLOCKED na Windows |
| [Integracja](https://github.com/qdominik/HomeBack.app/actions/runs/48958334721) | 415442f | PASS / 1149 | 112 / 0 / 3 | 1 / 1 | 7,4 min | PASS | PASS po retry |

App obejmuje czystą instalację, audyt, kontrakt przykładowego env, kontrolę eksportów marki, testy logiki, lint i build. Podano ponowienia pojedynczych testów, oddzielnie od ponowień jobów. Logi serwera zawierają też Error: aborted na main i gałęziach. Na main są 24 takie wpisy bez nieudanych testów. W CI CLI wystąpił także komunikat o zajętym kluczu cache npm przy równoległych jobach. Pierwsze podsumowanie z flaky=1 w kroku weryfikacji sanitizera to kontrolowana próbka. Wyniki w tabeli pochodzą z właściwego kroku E2E i jego podsumowania po redakcji.


### A. React i DOM

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Spójność grafu | npm view, czyste ci, tsc, logika | 3 węzły locka, bez zmian schedulera i typów DOM | PASS |
| SSR, RSC, nawigacja, sesje i formularze | Produkcyjny build i Chromium w CI, auth-regression, dashboard-card-order, mobile-navigation, item-photo-recovery, roles-invites | [#182](https://github.com/qdominik/HomeBack.app/pull/182). Pierwsza próba HTTP 403 packages.microsoft.com podczas apt dla Chromium. Powtórzono wyłącznie nieudany job | PASS po ponowieniu instalacji na innym runnerze, bez retry testów |
| Hydration | Kontrola konsoli i pageerror w osobnej próbie przeglądarkowej | Chromium na buildzie 524f1aa, 39 obserwacji w tych samych scenach co D, w tym rejestracja i utworzenie rzeczy | Brak pageerror i komunikatów o hydration |

### B. Sesja Supabase JS i zgodność aplikacji

**BLOCKED dla [#153](https://github.com/qdominik/HomeBack.app/pull/153).** [Historyczne CI](https://github.com/qdominik/HomeBack.app/actions/runs/46264363417) na 3d0e460 sprawdziło podstawowe przepływy. Własny test awarii ujawnił zmianę, której zielony wynik nie wyklucza. Zainstalowany `@supabase/ssr` 0.12.7 deklaruje peer `^2.114.0`, obejmujący 2.117.3, proponowane 2.119.2 oraz [stabilne 2.120.0](https://github.com/supabase/supabase-js/releases/tag/v2.120.0).

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Odświeżanie cookie | Wygasła syntetyczna sesja, rzeczywisty createServerClient, wstrzyknięty fetch i pamięciowy magazyn getAll/setAll | Dla każdej z 3 wersji getClaims wywołało token i user, 1 zapis odnowionego cookie, poprawny sub | PASS w izolacji |
| Wylogowanie | Ważna sesja, udane getClaims, domyślne signOut, odpowiedź 204 | 3/3 usunięte cookie i brak sesji | PASS w izolacji |
| Awaria po weryfikacji sesji | Jak wyżej, osobno HTTP 500 i TypeError w fetch logout | 6/6 AuthRetryableFetchError. W 2.117.3 sesja i cookie zniknęły, w 2.119.2 i 2.120.0 obie wartości pozostały | FAIL zgodności aplikacji |
| Logowanie, rejestracja, potwierdzenie | Przegląd src/app/(auth)/actions.ts, auth/confirm/route.ts i invite/login/route.ts | signInWithPassword, signUp, verifyOtp i exchangeCodeForSession, odświeżanie przez src/lib/supabase/proxy.ts | Brak stwierdzonej zmiany sygnatur, test izolowany nie obejmuje przeglądarki |
| PostgREST, role, zdjęcia | Przegląd src/app/(app)/items/actions.ts, dashboard/actions.ts i src/lib/app-context.ts | Kontrole gospodarstwa i ścieżek przed pobraniem, podpisywanie miniatur w wyszukiwaniu dla admina i dorosłego, obsługa błędu podpisu | Przegląd kodu, wymagana dalsza weryfikacja rzeczywistych sesji, uprawnień, zaproszeń i dostępu między gospodarstwami |

[Zmiana Auth od 2.119.0](https://github.com/supabase/supabase-js/pull/2786) jest zamierzona. W Hauso `src/app/auth/signout/route.ts:11` ignoruje błąd i odpowiada 303 do loginu. Przy nadal ważnej sesji `src/app/(auth)/login/page.tsx` może od razu odesłać do dashboardu lub rejestracji. Ryzyko dotyczy m.in. urządzeń współdzielonych. Osobno istnieje wcześniejszy przypadek niedostępności już na etapie getClaims, gdzie handler pomija signOut. Przed integracją obsłużyć oba błędy w osobnej poprawce z testem, zapewnić możliwość ponowienia, rozróżnić zakończenie sesji lokalnej i globalnej oraz nie sygnalizować sukcesu bez potwierdzenia. Zweryfikować ponowne wejście do chronionej trasy po wylogowaniu. Nie zmieniać RLS. Wycofanie SDK przez powrót do poprzedniego manifestu i lockfile nie unieważnia już aktywnych sesji.

[Porównanie zmian](https://github.com/supabase/supabase-js/compare/v2.117.3...v2.119.2) obejmuje także typowanie select i RPC bez argumentów, opcjonalny fetch zapytań, kodowanie uploadu, zmianę rozpoznawania błędów exists, pomijanie niezdefiniowanych opcji pliku, trwałe broadcasty i metadane X-Client-Info. Brak użycia kanałów Realtime w src. [Poprawka Storage 2.119.2](https://github.com/supabase/supabase-js/pull/2878) dodatkowo sprawdza cel URL obiektu. Nie znaleziono przypisanego GHSA w zapytaniu GitHub Advisories dla @supabase/storage-js@2.117.3. Zachować priorytet tej poprawki przy odblokowaniu Auth. 2.120.0 dodaje m.in. clientInfo, bez rozwiązania regresji aplikacyjnej.

### C. Nodemailer i zaproszenia

[Propozycja #183](https://github.com/qdominik/HomeBack.app/pull/183) na `cbaca20f6c41faa87e90614530324c9e437a9af6` zastępuje [#151 z komentarzem](https://github.com/qdominik/HomeBack.app/pull/151#issuecomment-7649022917). Na `2ca8d94` w [#151](https://github.com/qdominik/HomeBack.app/pull/151) tylko zielone kontrole Vercel, bez formalnego review. [CI #183](https://github.com/qdominik/HomeBack.app/actions/runs/48956929545).

* npm latest z 9 XII, 10.2.1 → 10.6.6 zamiast 10.6.1. Node ≥20. Wyłącznie pin w manifeście i lockfile oraz rekord wersji, integralności i URL, bez nowych skryptów i podzależności. [10.4.1](https://github.com/nodemailer/nodemailer/releases/tag/v10.4.1) koryguje odwzorowanie domen i komentarzy w adresacie, istotne przy walidacji. Zapytanie GitHub Advisories dla npm nodemailer@10.2.1 nie zwróciło identyfikatora. [10.5](https://github.com/nodemailer/nodemailer/releases/tag/v10.5.0) zmienia kodowanie nagłówków. [10.6.2](https://github.com/nodemailer/nodemailer/releases/tag/v10.6.2) propaguje błędy generowania wiadomości. [10.6.4](https://github.com/nodemailer/nodemailer/releases/tag/v10.6.4) i [10.6.5](https://github.com/nodemailer/nodemailer/releases/tag/v10.6.5) zachowują kod odmowy SMTP przy rozłączeniu w PIPELINING. [10.6.6](https://github.com/nodemailer/nodemailer/releases/tag/v10.6.6) poprawia daty cookies w fetch. Hauso nie używa tu OTP, puli, załączników ani pobierania URL.
* `src/app/(app)/family/actions.ts`, `src/lib/people/people.ts`, `src/lib/email/{config,transport,invitation-message,invitation-delivery}.ts`. Jedynie zaproszenia domowników. Stały nadawca i temat, normalizacja adresu, brak białych znaków wewnątrz, dokładna allowlista Preview przy utworzeniu i ponowieniu. Regex nie gwarantuje pełnej zgodności z parserem SMTP. Przed aktywacją produkcyjną oddzielnie zweryfikować adresy IDN oraz zgodność adresu koperty z wejściem. Tekst i HTML z escapowaniem, token we fragmencie URL, blokady dostępu do plików i URL. TLS implicit 465 wg decyzji lub wymagany STARTTLS, weryfikacja certyfikatu, limity 10/10/15 s dla połączenia, powitania i gniazda, bez logowania SMTP. Mailpit tylko lokalnie z flagą E2E. Konfiguracja odrzuca Production. Zgodnie z `docs/decisions/roles-invites-email-delivery.md` przyjęcie przez serwer nie dowodzi doręczenia. Osobny kanał Auth Supabase wymaga własnego monitorowania odbić, aktualizacja nie rozwiązuje tego problemu.

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Instalacja, zgodność i diagnostyki | Node 24.18.0, npm 11.16.0, ci, audit, tsc --noEmit, lint, test:logic | [#183](https://github.com/qdominik/HomeBack.app/pull/183), testy invitation-email w pakiecie 12 + 433 + 38 | 483/483, audit 0, bez błędów TS i ESLint, 3 ostrzeżenia docs/design i ostrzeżenie instalacji unrs-resolver |
| MIME, TLS, błędy | Skompilowany transport i renderer, serwer na loopback z certyfikatem lokalnym, bez dostawcy | lokalnie audit1212/mail/probe.cjs i probe.log | 6/6. Przyjęcie multipart tekst + HTML i temat, 535 auth, 452 rate_limit, 550 + rozłączenie rejected, odmowa STARTTLS bez wysłania AUTH, timeout powitania po 10 s |
| Zewnętrzna dostarczalność | Bez wysyłek i bez zmian hosted | brak | Nie testowano |

Przed merge niezależne review klasyfikacji odmów i wyników CI. Po merge powtórzyć test zaproszenia w izolacji. Revert commita i npm ci przywraca również poprzedni parser. Bez zmian DB i RLS.

### Propozycja polityki Dependabota

[Draft #181](https://github.com/qdominik/HomeBack.app/pull/181) `a0a74913e85d0342eae8b4c61df3747dac0d7cf5`, [CI](https://github.com/qdominik/HomeBack.app/actions/runs/48956787579). REQUIRES OWNER DECISION. Dziesięć PR-ów bota wypełnia limit. Zostawić cykl tygodniowy i obniżyć limit równoległych PR-ów wersji do pięciu. Dwie grupy minor/patch dla React + DOM + obu typów oraz Tailwind + plugin PostCSS. Pozostałe dev, runtime i major osobno. Sprawdzić zgodność par po każdej aktualizacji. Ignorować wyłącznie rutynowe major @types/node do zmiany Node 24, bez blokowania zakresów wersji. Reguły grup dotyczą version-updates. [Opcje GitHub](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference). Usunąć odwołanie do [brakującej etykiety](https://github.com/qdominik/HomeBack.app/pull/151#issuecomment-7068955463), potwierdzone przez gh label list. Lokalnie PASS js-yaml, asercje składu grup względem manifestu, typów aktualizacji, limitu i wyjątku, git diff --cached --check. Wyłącznie .github/dependabot.yml. Po niezależnym review i decyzji właściciela sprawdzić dwa cykle na gałęzi domyślnej pod kątem zaległości. Wycofanie przez revert [#181](https://github.com/qdominik/HomeBack.app/pull/181).

### D. Tailwind i wygląd

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Zgodność z Turbopack i Node | Dwa buildy produkcyjne, tsc, brand check, CI | [Next #101307](https://github.com/vercel/next.js/pull/101307) przypiął 4.3.3 w generatorze i testach m.in. przez ładowanie ESM w Node 20.9.0. Node 24.18.0 ładuje magic-string 1.4.5 | PASS |
| Graf | Tylko lock, ^4 w manifeście | Rodzina Tailwind i Oxide, WASM, Lightning CSS 1.32 → 1.33, magic-string, sourcemap-codec, enhanced-resolve, graceful-fs, tapable. Bez zmiany tokenów, CSS i szablonów | Brak nowego skryptu |
| Dashboard, Rzeczy, edycja, dodawanie w dialogu, Dom, kategorie, ustawienia | Playwright 1.63.0, Chromium 153.0.8010.12 Windows, DPR 1, 390×844, 820×1000, 1440×1000 | 13 scen × 3 rozmiary × 2 SHA, 78 PNG i meta.json lokalnie. To samo syntetyczne gospodarstwo. Logo i dashboard również w Codex Browser | 39/39 par z zerową różnicą RGBA |
| Nawigacja, menu, hover, focus, active, disabled | Najechanie, Tab i Shift+Tab, mouse.down, otwarcie menu. W formularzach wykryto po 2 widoczne wyłączone kontrolki | Porównanie całych kadrów i testy kontrastu | Bez różnic w kadrach |
| Rytm domu | Godzina 18 w Warszawie, faza evening, tryb light i dark w podglądzie, wyłączony ruch na potrzeby porównania | Brak pageerror i komunikatów o hydration w obu seriach | Bez różnic. Lista zakupów poza main |

### E. Playwright

Projekt ma wyłącznie Chromium z Desktop Chrome i emulacją mobilną w testach. Chromium 153.0.8010.12 → 160.0.8195.19, Firefox 155 → 162 i WebKit 26.6 → 27.2 według browsers.json. Dwa ostatnie nie są wykonywane w repozytorium. Brak obrazu Docker Playwright. Lokalnie pobrano Chrome i Headless Shell, CI instaluje Chromium z zależnościami. Od 1.64 deskryptor urządzenia przenosi screen. 1.65 zmienia importy CSS, 1.66 m.in. ścieżkę cookie, ARIA required, oczekiwanie na Promise i opcje nagrań. Ryzyko dotyczy emulacji, lokalizatorów, sesji i redakcji artefaktów.

Bez zmian konfiguracji. Jeden worker, fullyParallel false, 60 s na test, 10 s expect, jeden retry CI, zero lokalnie. Reportery github + JSON w CI i list lokalnie. Zrzuty przy błędzie, trace i wideo zachowane dla porażek. Diagnostyki po sanitizacji oraz UI foundation z retencją 7 dni. Początkowo 7/7 testów sanitizera w 1.66.0. Historyczne [#149](https://github.com/qdominik/HomeBack.app/pull/149) po retry nadal nie widziało elementu przy odnowieniu zaproszenia. Sanitizer odmówił publikacji. Nie publikowano surowych śladów i nie aktualizowano snapshotów. Dwa skip M4D8 dotyczą oddzielnych fixture dorosłego i dziecka. Trzeci test wyłączonych zaproszeń uruchamia się osobno w CI. Czasy porównywać orientacyjnie ze względu na obciążenie runnerów.

**Znaleziony i naprawiony błąd.** Po zielonym CI d693468 wymuszono pojedynczą porażkę w zewnętrznym specu bez danych użytkownika. Rzeczywisty trace na 1.63.0 miał format 9 i przechodził redakcję, na 1.66.0 miał format 10 i był odrzucany. W modelu Playwright zmiana dotyczy połączenia identyfikatorów kroku i wywołania. Commit [e76a501](https://github.com/qdominik/HomeBack.app/commit/e76a5015483d01065394b9273d774e0c6c9bfa94) przyjmuje tylko konteksty 9 i 10, bez poszerzania listy publikowanych pól. Odrzuca również nieznany kontekst obok dozwolonego. Testy obu formatów z kontrolą sekretów i modelu TraceLoader przeszły, 8/8. Powtórna redakcja tego samego rzeczywistego archiwum v10 PASS. Model odczytał 19 akcji Chromium, archiwum zawierało jedynie metadane trace i network. W pierwszym i końcowym przebiegu Actions potwierdzono artefakty e2e-main-diagnostics, e2e-kill-switch-diagnostics i ui-foundation-screenshots.

### F. Migracja Supabase CLI

**BLOCKED dla [#150](https://github.com/qdominik/HomeBack.app/pull/150).** Lokalny eksperyment `audit/hauso-f1212`, baza a8163fe. W npm tag latest to [3.6.0](https://github.com/supabase/cli/releases/tag/v3.6.0), v2.stable to 2.122.1. Sprawdzono dokładnie 3.4.0 z PR. Nowsze poprawki uruchamiania i resetowania stosu w 3.6.0 uzasadniają dodanie tej wersji do następnej macierzy, bez przenoszenia wyników z 3.4.0.

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| npm i PowerShell | npm ci, następnie instalacja supabase@3.4.0 jako dokładnej devDependency, uruchomienie lokalnego supabase.cmd | Windows x64, Node 26.13.1, npm 12.0.2. Zmiana 9 wersji w locku, wrapper i 8 opcjonalnych binariów. Brak nowego skryptu instalacji. npm dodatkowo przesortował fast-glob w manifeście | PASS z EBADENGINE projektu i zablokowanym skryptem unrs-resolver. Powtórka na 24.18.0 / 11.16.0 poniżej |
| Docker i konfiguracja | Docker 29.10.1 klient i serwer, ps -a, status -o json i env | Poza piaskownicą obie wersje zwracają lokalny API na 54321. W v3 MAILPIT_URL zamiast INBUCKET_URL, obecne nazwy kluczy wymagane przez ci.yml. Vector zakończony kodem 0, Edge Runtime 255, imgproxy i pooler nieaktywne | Odczyt PASS. Nie potwierdza pełnego startu. Brak dostępu do named pipe w piaskownicy nie oznacza awarii Engine |
| Migracje i SQL | v3 migration list oraz db query --local, tylko SELECT na 127.0.0.1:54322 | SELECT 1 poprawny. 27 wspólnych wpisów. Tylko w repo 20261126145354 i 20261205181200, tylko w lokalnym rejestrze 20261211155210 i 20261211211900. Tabela household_weather_location i kolumna module_order istnieją | Rozbieżność rejestru. Nie naprawiano ani nie wykonywano migracji |
| Czysty start, 29 migracji, odtworzenie danych, pgTAP/RLS, Auth, Storage, Realtime, E2E i restart | Weryfikacja izolacji projektu i komend start, stop, test db, functions serve, gen types, logs przez --help | Wspólny project_id i porty, brak katalogu supabase/functions, Edge Runtime i Vector nieaktywne. AGENTS.md wymaga ręcznego start/stop/reset przez właściciela | NIEWYKONANE na świeżym stosie Windows. Generowanie typów na istniejącej instancji i Ubuntu CI opisano poniżej |
| Powrót | Po próbie v3 ponowna instalacja 2.120.0 w osobnym prefiksie, --version i status | Ponownie 2.120.0 i lokalny API oraz INBUCKET_URL | PASS dla klienta, rollback obrazów i danych niewykonany |

Wersje z `supabase services`, [Dockerfile 2.120.0](https://github.com/supabase/cli/blob/v2.120.0/apps/cli/src/shared/services/Dockerfile) i [Dockerfile 3.4.0](https://github.com/supabase/cli/blob/v3.4.0/apps/cli/src/shared/services/Dockerfile). Stan kontenera jest niezależny od wersji zainstalowanego CLI.

| Usługa | Zastane lokalnie | CLI 2.120.0 | CLI 3.4.0 |
|---|---|---|---|
| PostgreSQL | 17.6.1.155 | 17.11.0.004 | 17.12.0.002 |
| Auth | 2.195.0 | 2.197.0 | 2.198.0 |
| PostgREST | 14.15 | 16.4 | 16.6 |
| Realtime | 2.112.6 | 2.140.10 | 2.177.1 |
| Storage | 1.68.1 | 1.79.36 | 1.98.8 |
| Edge Runtime | 1.74.2 | 1.77.4 | 1.79.5 |
| Studio | 2026.07.06-sha-66cf431 | 2026.10.05-sha-94b8b06 | 2026.11.23-sha-4a73166 |
| postgres-meta | 0.96.6 | 0.100.0 | 1.0.0 |
| Logflare | 1.46.0 | 1.52.0 | 1.50.15 |
| Supavisor | brak | 2.9.13 | 2.10.1 |
| Vector | 0.53.0-alpine | 0.58.0-alpine | 0.58.0-alpine |
| Mailpit | 1.30.2 | 1.31.3 | 1.31.3 |

Bez zmian między katalogami CLI pozostają też Kong 2.8.1, imgproxy 3.26.0, pg_prove 3.36, migra 3.0.1663481299 i pgadmin-schema-diff cli-0.0.5. Zwrócić uwagę na cofnięcie Logflare i sprawdzić współpracę z Vector.

[Przewodnik v3](https://supabase.com/docs/guides/local-development/cli/migrating-to-v3), [changelog](https://supabase.com/changelog/supabase-cli-v3) i [3.4.0](https://github.com/supabase/cli/releases/tag/v3.4.0) wskazują następujące skutki dla projektu.

- Baza, migracje, Storage i generacja typów domyślnie lokalne. Flagi linked, project-ref, db-url i project-id dla typów są wygaszane na rzecz remote. Polecenia zmieniające hosted wymagają świadomego potwierdzenia. Nie włączać automatycznej zgody. Lokalnie migration down i zbiorcze repair mogą już nie pytać. Zmiana formatu target w JSON, komunikaty celu na stderr.
- Priorytet flag, środowiska procesu i plików env przed konfiguracją. Domyślny pg-delta może zmienić SQL diff i pull. Projekt ma już włączony pgdelta i właściwą sekcję local_smtp. Zachować jawne auto_expose_new_tables=false z decyzji supabase-cli-2-120-bootstrap. Sprawdzić reguły domyślnych uprawnień funkcji dla anon oraz testy 0009.
- Usunięto osobny supabase-go i stare opcje, zmieniono potwierdzanie usuwania sekretów oraz stosowanie ustawienia SMS przy config push. Istniejący TOML działa. JSONC dotyczy nowego init. v3 ostrzega o auth.email.enable_signup i auth.sms.enable_signup, zastępowanych przez enabled w odpowiednich sekcjach, oraz o --local w ci.yml:144. Usunięcia zapowiedziano na v4. Przy wsparciu obu linii trzeba najpierw sprawdzić zgodność z v2.
- Workflow database-cli-compatibility.yml ma 2.109.1 i 2.120.0 oraz filtr ścieżek, który nie obejmuje samej aktualizacji npm. W osobnym PR migracyjnym uruchomić porównanie na jednorazowych runnerach Ubuntu z tą samą bazą kodu, uwzględnić migrację istniejących danych, współbieżność zaproszeń, porównanie wygenerowanych typów z przeglądem różnic, test po ponownym starcie i próbę odzyskania na świeżym stosie v2. Seed jest wyłączony, potrzebne są syntetyczne dane testowe.
- Na Windows właściciel powinien uruchomić cykl w oddzielnej maszynie z własnym Docker Engine. Sama zmiana project_id nie izoluje testów. tests/e2e/auth-regression.spec.ts:66 wskazuje supabase_db_Homeback.app, testy poczty i Auth używają stałych portów 54324 i 54321, a skrypty zaproszeń domyślnie wskazują ten sam kontener. scripts/setup-local-dev.ps1 resetuje bazę. Nie używać na wspólnym środowisku. Przed integracją potwierdzić dostęp do Engine, kondycję Vector i Edge Runtime, zachować istniejące wolumeny. Powrót przez manifest i lock z v2, npm ci i odtworzenie kopii logicznej w osobnej instancji, bez otwierania wolumenów v3 starszymi obrazami.

**Dodatkowe próby na osobnych gałęziach.**

* B, feature/team-a-test-js-1212. Zmieniono tylko manifest i sześć węzłów locka (supabase-js, Auth, Functions, PostgREST, Realtime i Storage). Na 2.119.2 tsc i 483 testy logiki PASS. Osobne CI objęło rejestrację, logowanie i wylogowanie przy działającej sieci, zaproszenia, izolację gospodarstw, edycję i JPEG z miniaturą po ponownym odczycie. Dwa testy roli w M4D8 nadal pominięte. pgTAP weryfikuje warstwę bazy niezależnie od SDK. Awaria signOut jest osobnym ustaleniem bezpieczeństwa sesji, nie występuje w standardowym teście sukcesu.
* F, feature/team-a-test-cli-1212. Powtórzono npm ci i supabase --version w PowerShell na 24.18.0 / 11.16.0 z wynikiem 3.4.0. Generacja gen types typescript --local --schema public na wspólnym schemacie przez 2.120.0 i 3.4.0 dała identyczny SHA-256 AD7AE0A6B06D3539FE771990A07F76D8426E253DF9EE943CA3D061056CEEFFF0. Nie zastępowano pliku typów aplikacji.
* Ubuntu w CI CLI 3.4.0. Logi startu dla Database i E2E zawierają po 29 migracji od zera. Start, status, testy pgTAP oraz zatrzymanie jednorazowego stosu zadziałały. Pierwszy przebieg E2E i retry nie przeszły asercji dashboard-card-order.spec.ts:408. Wynik zawierał najpierw recent-items, category-count, rooms (dokładnie trzy moduły szkieletu z src/app/(app)/dashboard/loading.tsx), potem poprawną czwórkę zaczynającą się od activity bez rooms. Funkcja dashboardOrder zbiera wszystkie elementy data-dashboard-module przez evaluateAll bez oczekiwania na zniknięcie szkieletu. Istnieje silna przesłanka wyścigu przy renderowaniu, brak dowodu na błąd zapisu w bazie. Ponowienie całego joba E2E na świeżym runnerze tego samego SHA przeszło bez retry pojedynczych testów. Osobno potwierdzić ustabilizowanie DOM i nadal sprawdzać pełną kolejność oraz widoczność. Nie zmieniano testu.

### G. Typy Node i rzeczywisty runtime

**[#128](https://github.com/qdominik/HomeBack.app/pull/128) — RECOMMEND CLOSE.** [#100](https://github.com/qdominik/HomeBack.app/pull/100) świadomie dopasował deklaracje do Node 24 po wcześniejszych [#72](https://github.com/qdominik/HomeBack.app/pull/72) i [#95](https://github.com/qdominik/HomeBack.app/pull/95). W [#128](https://github.com/qdominik/HomeBack.app/pull/128) (`af4c667`, [CI](https://github.com/qdominik/HomeBack.app/actions/runs/46264368652) 3/3, automatyczny rebase wygasł) przechodzą także `undici-types` 7.24.6 → 8.9.0. Same deklaracje nie dostarczają implementacji API.

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Dev i skrypty | PATH, engines, .nvmrc, package scripts | Domyślnie Windows 26.13.1 / npm 12.0.2. Skrypty node i next korzystają z PATH | Rozjazd z wymaganymi 24.18.0 / 11.16.0. Sprawdzać obie wersje po aktywacji środowiska |
| CI i build | Oba workflow, actions/setup-node@v7, npm run build | .nvmrc 24.18.0 w App, Database, E2E i database-cli-compatibility | npm z dystrybucji Node, bez osobnego wymuszenia wersji npm w workflow |
| Preview i Production | vercel inspect i GET /v13/deployments, pola nodeVersion i projectSettings.nodeVersion | Preview `dpl_EgcbXepqwyLjzTjyVLqE24e9E2cC` dla `851b68a`, Production `dpl_8nNUqkuEs7j71sfqviXHpFSr5s55` dla `a8163fe` | Oba 24.x. Metadane nie ustalają patcha procesu. [Wersje Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) |
| Dostępność API | TS 5.9.3 --noEmit --module nodenext, odrębne typeRoots, `import { boundedChannel } from "node:diagnostics_channel"; boundedChannel("example");` | 24.19.2 odrzuca z TS2305, 26.6.11 przyjmuje, `typeof require("node:diagnostics_channel").boundedChannel` na 24.18.0 daje undefined | Udowodnione ryzyko przyszłej regresji. Przykład kontrolny poza aplikacją |

Pozostawić 24.x z testami na 24.18.0, bo nawet późniejsza wersja minor może deklarować nowsze API. W aktualizacjach wersji Dependabota pomijać major typów Node do świadomej migracji CI, dev i Vercel. [Zasady DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped#how-do-definitely-typed-package-versions-relate-to-versions-of-the-corresponding-library).

### H. Migracja ESLint

**[#104](https://github.com/qdominik/HomeBack.app/pull/104) i [#152](https://github.com/qdominik/HomeBack.app/pull/152) — BLOCKED.** [TOOL-ESLINT10](../product/homebase-product-spec.md#tool-eslint10--usunąć-brak-wsparcia-eslint-9) pozostaje pilny ze względu na [koniec wsparcia ESLint 9](https://eslint.org/version-support/). [Migracja v10](https://eslint.org/docs/latest/use/migrate-to-10.0.0) zmienia wyszukiwanie konfiguracji i API reguł. W [#98](https://github.com/qdominik/HomeBack.app/pull/98) plugin React korzystał z usuniętego `context.getFilename`. [Poprawka Next #99628](https://github.com/vercel/next.js/pull/99628) adaptuje kontekst reguł, parser i resolver od Next 16.4.

- [#104](https://github.com/qdominik/HomeBack.app/pull/104) ma wyłącznie samokontrolę COMMENTED. [CI z 13.10](https://github.com/qdominik/HomeBack.app/actions/runs/38408733734) dotyczyło stosu z [#103](https://github.com/qdominik/HomeBack.app/pull/103). [#102](https://github.com/qdominik/HomeBack.app/pull/102) zamknięto, [#103](https://github.com/qdominik/HomeBack.app/pull/103) scalono, [#148](https://github.com/qdominik/HomeBack.app/pull/148) podniósł Next. GitHub i `git merge-tree --write-tree` potwierdzają konflikty w obu plikach package*.json. Przepisanie całych plików z `8052054` cofnęłoby Next/config 16.4.6 → 16.4.0, Nodemailer 10.2.1 → 10.0.16 i parser 8.74.0 → 8.63.0. Po [usunięciu wyjątku minimatch 1 grudnia](../decisions/minimatch-eslint-audit.md) ochronę zapewnia już sam parser z minimatch 11.0.10. Stary lock ma 10.2.5 i 10.2.6 podatne na [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249). Listopadowy test 10.15.0 usuwał problem audytu, zostawiał trzy konflikty.
- [#152](https://github.com/qdominik/HomeBack.app/pull/152) `9e68be5` łączy się tekstowo, ale nie ma wyników App/Database/E2E w statusCheckRollup. Zachowuje parser 8.74.0, dodaje minimatch 11.0.9 i przenosi trzy wtyczki pod eslint-config-next. To nie zmienia ich kontraktu peer. W [#128](https://github.com/qdominik/HomeBack.app/pull/128) i [#152](https://github.com/qdominik/HomeBack.app/pull/152) brak formalnych reviews, bot zgłasza brak etykiety dependencies.

| Składnik | Lock main → rejestr npm latest | Wsparcie ESLint 10 |
|---|---|---|
| [ESLint](https://github.com/eslint/eslint/releases) | 9.39.4 → 10.17.0, [#104](https://github.com/qdominik/HomeBack.app/pull/104) 10.12.0, [#152](https://github.com/qdominik/HomeBack.app/pull/152) 10.16.0 | Node ^20.19.0, ^22.13.0 lub >=24 |
| [eslint-config-next](https://registry.npmjs.org/eslint-config-next/16.5.1) | 16.4.6 → 16.5.1 | >=9, obie linie używają tych samych trzech rodzin wtyczek |
| [react](https://registry.npmjs.org/eslint-plugin-react/7.37.5) | 7.37.5 bez zmiany | Do ^9.7 |
| [import](https://registry.npmjs.org/eslint-plugin-import/2.32.0) | 2.32.0 bez zmiany | Do ^9 |
| [jsx-a11y](https://registry.npmjs.org/eslint-plugin-jsx-a11y/6.10.2) | 6.10.2 bez zmiany | Do ^9 |
| [react-hooks](https://registry.npmjs.org/eslint-plugin-react-hooks/7.1.1) | 7.1.1 bez zmiany | Tak |
| [typescript-eslint](https://registry.npmjs.org/typescript-eslint/8.74.0) | 8.74.0 → 8.75.0 | Tak w obu |

**Eksperyment** na `experiment/team-a-eslint10-1212`, od `a8163fe`, Windows, Node 24.18.0 / npm 11.16.0. Wybrano najnowszy stabilny ESLint 10.17.0, by sprawdzić, czy upstream usunął blokery od czasu [#152](https://github.com/qdominik/HomeBack.app/pull/152). Zachowano Next/config 16.4.6, `eslint.config.mjs`, adapter `tools/next-eslint-glob` i override. Lokalny diff pozostaje materiałem testowym.

| Wymaganie | Sposób weryfikacji | Dowód | Wynik |
|---|---|---|---|
| Instalacja | npm ci po obu stronach, w próbie npm install --package-lock-only --save-dev --save-exact eslint@10.17.0 | 365 → 356 pakietów, trzy ERESOLVE overriding peer dependency na 10, npm ci --strict-peer-deps --dry-run zatrzymuje się już na import | Instalacja domyślna działa, zgodność peer FAIL |
| Diagnostyki | ESLint.lintFiles(["."]) i calculateConfigForFile dla każdego pliku, aktywne reguły z opcjami, isPathIgnored dla 12 wykluczeń i src | 310 tych samych plików, dwie konfiguracje dla 18 i 292 plików, identyczny SHA256 JSON `afabd62fc12e81b07600b5f9e35381d41935ddec8db7e198f37f3a789b634c7d` | 0 błędów, 3 identyczne zbędne wyłączenia @next/next/no-head-element w docs/design/ui01/reference/{render-temperature,render}.tsx i docs/design/ui02/render.tsx |
| Kontrolowane błędy | 12 testów glob i [3 testy z #104](https://github.com/qdominik/HomeBack.app/blob/805205459e8da56c85d98cfaab166e1e80f5933a/tests/unit/eslint-config-compat.test.mjs), dodatkowo lintText dla `export function helper(x:any){if(x)useState(0);return x}` w src/probe.tsx | 15/15 po obu stronach, brak skip. Zakres JS globals i import resolver z dodatkowymi regułami tylko dla próbek. React display-name error, alt-text i no-img-element warning, no-explicit-any i rules-of-hooks error | PASS dla sprawdzonych ścieżek |
| Graf | npm audit --json oraz porównanie packages po ścieżce | 0 → 0, jeden ESLint, minimatch 11.0.12, parser nadal 11.0.10, pluginy 3.1.5. 17 dodanych i 32 usunięte ścieżki, żaden nowy wpis z hasInstallScript | Lockfile zmienia 1023 linie, także axe-core 4.12.1 → 4.14.1 i unrs-resolver z postinstall 1.12.2 → 1.13.0. Wymaga ograniczenia zmian pośrednich |

Nie proponować merge żadnego headu. Po uzyskaniu deklarowanego wsparcia trzech pluginów odtworzyć minimalny diff od świeżego main, ponowić próbki, strict peers, audit i pełną walidację z CI oraz niezależnym review. Build, E2E, baza i CI eksperymentu nie zostały uruchomione. Brak zmian aplikacji, danych i RLS. Wycofanie ewentualnej migracji wymaga przywrócenia pary manifest i lock oraz czystej instalacji.

#### Oddzielny audyt historycznych lockfile ESLint

`npm audit --package-lock-only --json` na oryginalnych manifestach i lockfile z Git. [#104](https://github.com/qdominik/HomeBack.app/pull/104) ma 19 unikalnych GHSA w 13 wpisach npm, w tym 2 critical, 1 high i 10 moderate według zbiorczego licznika pakietów. [#152](https://github.com/qdominik/HomeBack.app/pull/152) ma jeden low. **Wyników tych nie doliczać do main.** Zakresy dotyczą linii zidentyfikowanych przez npm. Ostatnia kolumna wskazuje proponowaną bezpieczną wersję poza podanym zakresem.

| PR i ścieżka | GHSA | Poziom | Zakres | Wersja poza zakresem |
|---|---|---|---|---|
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) ESLint → cross-spawn 7.0.6 | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | critical | `>=7.0.0 <7.1.0` | 7.1.2 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) ESLint → cross-spawn 7.0.6 | [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) | high | `>=7.0.4 <7.1.0` | 7.1.2 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) ESLint → cross-spawn 7.0.6 | [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | high | `>=7.0.0 <7.1.1` | 7.1.2 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) ESLint / config-array / estree → minimatch 10.2.5/6 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | moderate | `>=7.0.0 <11.0.1` | 11.0.12 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) ESLint / config-array / estree → minimatch 10.2.5/6 | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | moderate | `>=7.4.0 <=11.0.7` | 11.0.12 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | critical | `>=16.0.0 <=16.4.0` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) | high | `>=16.0.0 <=16.4.0` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-673q-mjm6-r5xr](https://github.com/advisories/GHSA-673q-mjm6-r5xr) | critical | `>=16.0.0 <=16.4.0` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h) | moderate | `>=16.3.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8) | moderate | `>=16.2.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) | moderate | `>=16.0.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2) | moderate | `>=16.0.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) | moderate | `>=16.0.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj) | moderate | `>=16.0.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next 16.4.0 | [GHSA-vvgp-ww4w-46vf](https://github.com/advisories/GHSA-vvgp-ww4w-46vf) | moderate | `>=16.4.0 <=16.4.4` | 16.4.6 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Nodemailer 10.0.16 | [GHSA-8c8m-p3m8-cjg8](https://github.com/advisories/GHSA-8c8m-p3m8-cjg8) | moderate | `>=3.0.0 <10.1.4` | 10.2.1 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Nodemailer 10.0.16 | [GHSA-m943-m63m-w62w](https://github.com/advisories/GHSA-m943-m63m-w62w) | moderate | `>=3.0.0 <10.1.4` | 10.2.1 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Nodemailer 10.0.16 | [GHSA-85x2-q946-cp5h](https://github.com/advisories/GHSA-85x2-q946-cp5h) | moderate | `>=3.0.0 <10.1.4` | 10.2.1 |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) Next config → hooks → Zod 4.4.3 | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | high | `<4.6.6` | 4.6.7 |
| [#152](https://github.com/qdominik/HomeBack.app/pull/152) ESLint → minimatch 11.0.9 | [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) | low | `>=11.0.6 <=11.0.9` | 11.0.12 |

- Next i Nodemailer to zależności runtime. Hauso korzysta z Server Actions i wysyłki zaproszeń SMTP, więc cofnięcie przywróciłoby ryzyko niedostępności i błędnego parsowania adresatów. Nie znaleziono `use cache` w src, a ItemPhotoImage używa unoptimized. Nie potwierdzono ekspozycji pozostałych ścieżek cache, SVG, Edge ani proxy. Zachowanie wersji main unika regresji. Przy zmianach konieczne testy SSR, sesji, zdjęć i poczty izolowanej.
- cross-spawn dotyczy procesów Windows, minimatch dopasowywania wzorców i cache, Zod walidacji kolekcji. W tych grafach to ścieżki deweloperskie i CI bez wykazanego przepływu danych użytkownika Hauso. Zachować poprawki main i unikać starego lockfile. Przy zmianie silnika dopasowań ryzykiem są pominięcia plików i błędy resolvera, dlatego wymagane są powyższe porównania.

## E. Kolejka integracji

**Warunek wspólny.** Właściciel decyduje osobno o każdym merge po niezależnym review. Przed każdym krokiem porównać bieżący main, ponownie sprawdzić diff obu manifestów, integralność locka i uruchomić CI na docelowym grafie. Zmiana podstawy przez [#177](https://github.com/qdominik/HomeBack.app/pull/177) lub [#180](https://github.com/qdominik/HomeBack.app/pull/180) unieważni część obecnych dowodów, zwłaszcza zestaw widoków i migracji. Po scaleniu sprawdzić CI main. Przy regresji odwrócić właściwy commit osobnym PR, przywracając razem manifest i odpowiadający mu lock, następnie npm ci i build. Nie nadpisywać całego locka starszą kopią.

| Kolejność | Zależności i ryzyko | Niezależne review i przed merge | Po merge i powrót |
|---|---|---|---|
| 1. [#182](https://github.com/qdominik/HomeBack.app/pull/182) | Para nierozdzielna, średnie | React/Next, SSR i transport, sesja, mobile, brak rozjazdu peer | Smoke formularzy i nawigacji. Cofnąć razem DOM, React i typy |
| 2. [#183](https://github.com/qdominik/HomeBack.app/pull/183) | Niezależny od React, średnie | Backend, SMTP, błędy transportu i adresy IDN. Zachować blokadę wysyłki produkcyjnej | Izolowane zaproszenie i odnowienie. Revert przywraca starszy parser |
| 3. [#184](https://github.com/qdominik/HomeBack.app/pull/184) | Bez zależności od poczty, średnie | Frontend, obrazy, motywy i focus na Node 24. Bez zmian tokenów | Sprawdzić nowy build i mobile. Cofnąć wyłącznie diff locka |
| 4. [#185](https://github.com/qdominik/HomeBack.app/pull/185) | Ostatni, aby zmiana przeglądarki nie utrudniła diagnozy poprzednich zmian. Średnie | QA i bezpieczeństwo, odczyt obu formatów trace, retry i artefakty po porażce | Smoke kontrolowanej porażki bez publikacji surowych danych. Cofnąć też obsługę trace i zainstalować poprzednią przeglądarkę |
| Osobno [#181](https://github.com/qdominik/HomeBack.app/pull/181) | Brak zależności kodowej, ryzyko kolejkowania | Maintainer i właściciel, zakresy ignore oraz grup | Obserwacja przez dwa cykle. Revert YAML |

Zamienniki rozliczają stare numery z B. [#128](https://github.com/qdominik/HomeBack.app/pull/128) nie ma miejsca w kolejce. [#153](https://github.com/qdominik/HomeBack.app/pull/153), [#150](https://github.com/qdominik/HomeBack.app/pull/150), [#104](https://github.com/qdominik/HomeBack.app/pull/104) i [#152](https://github.com/qdominik/HomeBack.app/pull/152) nie wchodzą do integracji do spełnienia warunków F. Testowy branch nie służy do wspólnego merge.

**Próba łączna.** [feature/team-a-test-integrated-1212, 415442f55afe1e9fd0219af3d142da4defd5ae55](https://github.com/qdominik/HomeBack.app/commit/415442f55afe1e9fd0219af3d142da4defd5ae55) od a8163fe. Wyłącznie #182, #183, #184 i #185 wraz z poprawką e76a501. Bez konfiguracji Dependabota. Złożono odrębne zmiany kluczy JSON, sprawdzając kolizje przed zapisem. Liczba wpisów packages 460 → 460 z korzeniem, 45 zmian wersji, w tym 38 w grupie CSS. Bez nowego hasInstallScript. Zmienione archiwa z registry.npmjs.org mają integrity, pięć zależności inBundle WASM obejmuje archiwum rodzica. npm ci na Windows zainstalowało 366 pakietów, npm ls --all i tsc --noEmit zakończyły się kodem 0. Pełny audyt i wariant bez dev po 0. [CI](https://github.com/qdominik/HomeBack.app/actions/runs/48958334721) zaliczyło App, 483 testy logiki, 1149 asercji pgTAP/RLS, 8 testów sanitizera i E2E.

**Niestabilność w integracji.** Spośród 116 scenariuszy Chromium 112 przeszło bez retry, 1 po retry i 3 zostały pominięte. W mobile-navigation.spec.ts:301 po wylogowaniu i otwarciu menu przy 1280 px przez 10 s nie znaleziono linku Zaloguj z href /login. Najpierw FAIL po 17,21 s, potem PASS po 7,124 s. Dodatkowo na tym samym SHA uruchomiono lokalnie pięć powtórzeń bez retry, 5/5 PASS w 48,2 s. W logach lokalnych wystąpił także komunikat o błędzie zapisu strumienia. Przyczyna niepotwierdzona. Przed merge sprawdzić w review gotowość menu po wylogowaniu i powtórzyć test na świeżym runnerze po każdej zmianie podstawy. Pozostawiono dotychczasowe asercje i limity. Pobrany z CI zredagowany trace-1.zip otworzył się w modelu Chromium Playwright 1.66.0. Zawierał pięć plików trace/network, 207 akcji i 142 zasoby w modelu. Retencja artefaktów CI wynosi 7 dni.

## F. Blokery i działania

| PR | Przyczyna i dowód | Próba, warunek wznowienia i następny krok |
|---|---|---|
| [#153](https://github.com/qdominik/HomeBack.app/pull/153) | Wylogowanie po utracie łączności może pozostawić aktywną sesję. Reprodukcja w B | 2.120.0 zachowuje tę samą semantykę. Oddzielna poprawka obsługi błędów getClaims i signOut z regresją na awarii i ponowieniu. Wtedy przetestować najnowszą wersję i izolację kont. |
| [#150](https://github.com/qdominik/HomeBack.app/pull/150) | Rozjazd lokalnego rejestru i częściowo wyłączone usługi. AGENTS.md wymaga ręcznego startu, stopu i resetu przez właściciela. Współdzielone nazwy, porty i wolumeny wykluczają bezpieczne użycie bieżącej instancji do prób od zera | Test klienta i jednorazowe CI nie weryfikują restartu oraz powrotu danych na Windows. Zapewnić osobną maszynę z Docker Desktop, wykonać cykl opisany w F powyżej, porównać nowszy patch i wygaszane flagi. |
| [#104](https://github.com/qdominik/HomeBack.app/pull/104) i [#152](https://github.com/qdominik/HomeBack.app/pull/152) | Trzy niespełnione kontrakty peer i stare locki, w [#104](https://github.com/qdominik/HomeBack.app/pull/104) także konflikty. Próba 10.17.0 w H | Czekać na oficjalne wsparcie react, import i jsx-a11y, następnie odtworzyć od main z kontrolą zakresu diagnostyk i pełnym CI. Nie obchodzić peer checks. |

## G. Decyzje właściciela

1. Po review rozstrzygnąć kolejne merge i zamknięcie odpowiadających im starych PR-ów. Zamknąć [#128](https://github.com/qdominik/HomeBack.app/pull/128) bez zmiany Node.
2. Przyjąć lub odrzucić politykę [#181](https://github.com/qdominik/HomeBack.app/pull/181). Proponowany limit 5 zmniejszy liczbę równocześnie otwartych PR-ów kosztem możliwego opóźnienia kolejnych.
3. Dla migracji CLI wyznaczyć izolowane środowisko Windows i wykonać zastrzeżone operacje start/stop. Nie resetować bieżącej bazy.
