# Spec 7.7 – Oppskrifter-siden og toppmenyen

## Mål
Rydde Oppskrifter-siden (seks tekstlenker ved tittelen, nettleserens standard-nedtrekkslister) og gi toppmenyen mer plass, i samme stil som oppskriftssiden (7.4).

## Endringer
- **Ved tittelen:** Hva kan jeg lage?, Middagsforslag og Lag handleliste som knapper med kant; Statistikk, Deling og Nylig slettet i `ToolbarMore` («Mer»), som nå også viser lenker og åpner mot venstre når den står sist på raden (fra 768 px).
- **Nedtrekkslister** (`CollectionBrowser`): `appearance: none`, avrundet, pil tegnet med gradienter i `currentColor`, så den følger lys og mørk modus og ser lik ut i Safari.
- **Konto i toppmenyen** (`AccountLink`): rund forbokstav (Young Serif på tint-flate) i stedet for e-posten; e-posten i `title` og som skjult tekst for skjermlesere. «Logg ut» står som før.

## Tester
`AccountLink.test.tsx`, `oppskrifter/page.test.tsx` (lenkene finnes), e2e (`openMore` åpner den synlige «Mer», også når Next holder forrige side skjult).

## Review Triage Log
- E2E fant to «Mer» i dokumentet: Next holder forrige side skjult (Activity). Hjelperen `openMore` velger bare den synlige.
- Bildene på kortene er like høye som teksten, så kort med merkelapper får større bilde enn kort uten. Akseptert (Maja ville ikke ha høyere kort).
