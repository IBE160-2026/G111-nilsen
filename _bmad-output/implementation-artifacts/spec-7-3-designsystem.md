# Spec 7.3 – Nytt designsystem

## Mål
Bytte den visuelle profilen fra «krem, Georgia og terrakotta» (en svært vanlig standard for KI-genererte apper) til en egen retning, valgt av Maja på designlerretet «RecipeMate – designretninger»: blanding av B «Nordisk ro» og C «Matbok», med Young Serif til oppskriftsnavn og overskrifter og Inter til tekst.

## Beslutninger
- Samme fargenavn som før (`--color-*`), så alle sider får ny palett uten å endres; nye tokens `--color-highlight` og `--color-on-highlight` (sennepsgul markering).
- Lys: bunn #F4F3EF, flater #FFFFFF, tint #E5EEE9, tekst #16201C / #56625D, aksent #1F5C4A, kontrollkant #76817C, markering #F3D27A.
- Mørk: bunn #111714, flater #19211D, tint #1F2E28, tekst #ECEEEC / #A9B5AF, aksent #86C9AD, kontrollkant #7F8C86, markering #E2C46A.
- Kontrast (WCAG 2.2 AA), regnet ut: tekst ≥ 5,37:1 og aksent ≥ 6,60:1 mot alle flater; kontrollkant ≥ 3,41:1 (krav 3:1); tekst på aksent 7,81:1 (lys) og 9,67:1 (mørk).
- Skrifter fra `src/fonts` via `next/font/local` (OFL-lisens ved siden av). Young Serif har bare vekt 400, så overskrifter har vekt 400 og `font-synthesis: none`.
- `DESIGN.md` er oppdatert først (fasit), og `tokens.test.ts` sjekker fortsatt at tokens.css stemmer.
- Fargen i adresselinjen og appmanifestet følger den nye paletten. Appikonene (PNG) har fortsatt den gamle fargen; de byttes i 7.4.

## Tester
`tokens.test.ts` (24 farger fra DESIGN.md), `fonts.test.ts` (filer, lisenser, `next/font/local`, variabler), `layout.test.ts`, `manifest.test.ts`. Skjermbilder i 390 og 1280 px, lys og mørk, er sett gjennom.

## Review Triage Log
- Inter ble valgt av Maja for brødtekst, selv om den er mye brukt; den er svært lesbar på små skjermer.
- Bare latin-utvalget av skriftene er med (dekker æøå og vanlige aksenter); kyrillisk o.l. faller tilbake til systemskrift.
