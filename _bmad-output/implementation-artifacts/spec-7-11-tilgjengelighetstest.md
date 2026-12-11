# Spec 7.11 – Automatisk test av tilgjengelighet

## Mål
Appen sier at den følger WCAG 2.1 AA, men det ble ikke testet automatisk. Faglærerens referanseprosjekt kjører axe-core i Playwright-testene; RecipeMate skal gjøre det samme.

## Løsning
- Ny utviklingsavhengighet `@axe-core/playwright` (4.14.1, låst versjon). `"gypfile": false` for better-sqlite3 er satt tilbake i `package-lock.json` etter installasjonen (issue 004).
- `e2e/tilgjengelighet.spec.ts`: to tester, uten og med innlogging. Testen med innlogging lager egen konto og data (oppskrift i mappe, forslag tatt i bruk, favoritt, vurdering, merkelapp, «Laget i dag», ukemeny, «Har hjemme»). Hver side åpnes med `page.goto`, måles med reglene `wcag2a`, `wcag2aa`, `wcag21a` og `wcag21aa` i lys og mørk modus, og sjekkes for sidelengs rulling. Begge prosjektene (360 og 1280 px) kjører testen. 31 sider og tilstander, 124 målinger.
- Ved brudd skriver testen side, fargemodus, regel og elementer, og resultatet lagres i `.e2e/tilgjengelighet-<prosjekt>-<innlogget|utlogget>.json`.
- `docs/tilgjengelighet.md`: rapport med resultattabell, funn og det verktøyene ikke kan sjekke.

## Funn og retting
- WCAG 2.5.3 (`label-content-name-mismatch`): knappen «+ ½» hadde navnet «Legg til en halv porsjon» / «Fjern den halve porsjonen». Nå fast navn «+ ½ porsjon» (`servingStepperMessages.halfName`), og `aria-pressed` bærer tilstanden. Testene i `ServingStepper`, `IngredientList`, `CookingMode` og `kjerneflyt.spec.ts` finner knappen på navn og `pressed`.

## Tester
Hele e2e-pakken: 66 tester (33 per bredde). Vitest: 173 filer, 3356 tester.

## Review Triage Log
- Skjermleser, 200 % tekst og 400 % zoom er ikke gjennomgått for hånd; står i rapporten som åpne punkter.
- Testen kjører i CI og tar ca. 1,5 minutter per bredde. Akseptert.
