# Spec 7.8 – Forsiden og Importer i ny design

## Mål
Forsiden og Importer-siden skal se ut som resten av appen etter designrunden (7.3–7.7).

## Løsning
- `home.module.css`: hovedknappen «Hent en oppskrift» bruker `--color-on-accent` (var før `surface-raised`, som ga lav kontrast i mørk modus), fokusring og hover; kort og trinn har tynn kantlinje (`border-hairline`), kortene får hover og fokus; kort- og trinntitler i Young Serif, trinnnumrene også.
- `ImportForm.module.css` og `EmptyState.module.css`: knappene er runde (`radius-full`) som på oppskriftssiden; tekstfeltet er hvitt (`surface-raised`) så det skiller seg fra bunnen.
- `importer/page.module.css`: de tre andre veiene inn (egen oppskrift, lim inn tekst, eksport og import) står under en tynn linje.
- Ingen tekster, ruter eller logikk er endret.

## Tester
Eksisterende tester dekker innholdet; e2e kjørt. Sjekket med skjermbilder 390 og 1280 px, lys og mørk.

## Review Triage Log
- Fokusringen på tekstfeltet er tykk (to lag). Beholdt: den er tydelig for tastaturbrukere.
