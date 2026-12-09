# 900 – Egne bilder (Story 7.5)

## Oppgave
Maja vil kunne laste opp bilder i oppskriftene som viser hva man lager.

## Plan
Claude foreslo også å vise bildet fra kildesiden, men det bryter NFR-7 (ingen bilder fra kilden). Maja valgte «bare egne bilder». Bildene lagres som filer, sjekkes og behandles på serveren, og vises bare for dem som kan se oppskriften.

## Resultat
- Opplasting, bytte og fjerning på egne lagrede oppskrifter; bildet vises øverst.
- Filtype fra innhold, maks 10 MB / 50 MP, EXIF/GPS fjernes, WebP 1600 px.
- `/bilde/<id>` med tilgangssjekk (404 for andre), rydding av ubrukte filer.
- 172 filer og 3348 tester grønne, e2e for opplasting og privat bilde.

## Åpne punkter
- 7.4: ny oppskriftsside rundt bildet; bilder på kortene i Oppskrifter.
- Test opplasting fra iPhone.
