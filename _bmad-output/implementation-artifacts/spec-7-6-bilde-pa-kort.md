# Spec 7.6 – Lite bilde på oppskriftskortene

## Mål
Maja ønsket et lite bilde mellom oppskriftsnavnet og hjertet på hvert kort, det samme bildet som er lastet opp i oppskriften.

## Løsning
- `RecipeSummary` har `photoId` (fra `selectSavedSummaries`), så alle kortlister får det.
- `/bilde/<id>?storrelse=liten` gir et kvadratisk utsnitt på 160 × 160 px (`makeThumbnail`), laget ved behov og holdt av nettleseren (`private, immutable`). Bare ett bilde lagres per oppskrift. Samme tilgangssjekk som det store bildet.
- `RecipeCard`: teksten i en egen kolonne, bildet (56 px, 48 px under 400 px skjermbredde) på samme linje til høyre for den, hjertet som før. Maja syntes kortene ble for høye med 72 px, så bildet ble gjort mindre. Bildet er pynt (tom alt-tekst), siden tittelen står i lenken.

## Tester
`RecipeCard.test.tsx`, `photo-processing.test.ts` (`makeThumbnail`), `photo-service.test.ts` (lite utsnitt, tilgang, `photoId` i listen), `route.test.ts`, oppsummeringstester i repositoriene, e2e (bildet lastes på kortet i Oppskrifter).

## Review Triage Log
- Det lille bildet lages på nytt for hver nettleser som ikke har det; med 160 px tar det noen millisekunder. Lagres eventuelt som egen fil senere om listene blir store.
