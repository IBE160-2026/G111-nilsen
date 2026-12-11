# Spec 7.10 – Appikoner og siste finpuss

## Mål
Appikonene fulgte fortsatt den gamle terrakottafargen. Skjemaene (innlogging, ny konto, «Legg inn selv») hadde firkantede knapper og felt i bunnfargen.

## Løsning
- Nye ikoner i `public/icons` (192, 512, maskable 512), `src/app/apple-icon.png` og `src/app/favicon.ico`: grønn bunn (`#1f5c4a`), «R» i Young Serif i `#f4f3ef`. Maskable-ikonet har glyfen innenfor sikkerhetssonen (46 % av høyden), og er uten avrundede hjørner så plattformen kan beskjære selv.
- `ManualRecipeForm.module.css` (brukes også av `AccountForm`): runde hovedknapper, hvite felt.
- Manifestets farger var allerede oppdatert (7.3).
- Mørk-modus-gjennomgang med skjermbilder 390 px av Mapper, Favoritter, Statistikk, Deling, Nylig slettet, Eksport og import, Lim inn, Legg inn selv, Hva kan jeg lage?, Middagsforslag, Logg inn og Ny konto (utlogget visning): ingen lesbarhetsfeil.

## Tester
Eksisterende tester og e2e.

## Review Triage Log
- Middagsforslag har bevisst sentrert tekst; «Logg inn for å se dette»-kortet arver sentreringen når man er utlogget. Beholdt, siden siden er én sentrert komposisjon.
