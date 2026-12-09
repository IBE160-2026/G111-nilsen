# Spec 7.9 – Handleliste og Ukemeny i ny design

## Mål
Handleliste og Ukemeny skal se ut som resten av appen etter designrunden.

## Løsning
- Hovedknappene «Lagre uka», «Lagre handlelisten», «Lag handleliste for uka» og kokemodusens primærknapp brukte `--color-surface-raised` som tekstfarge på aksentfyll; byttet til `--color-on-accent` så de er lesbare i mørk modus. Vekt 600 i stedet for 700.
- Dagtitler (`WeekPlan`), ukesammendrag og navn på lagrede lister står i Young Serif.
- Tallfelt og søkefelt er hvite (`surface-raised`), «Angre» er rund, kantlinjer på lagrede lister og ukesammendrag er tynne (`border-hairline`).
- Ingen tekster, ruter eller logikk er endret.

## Tester
Eksisterende tester og e2e; skjermbilder 390 og 1280 px, lys og mørk.

## Review Triage Log
- Ingen funn.
