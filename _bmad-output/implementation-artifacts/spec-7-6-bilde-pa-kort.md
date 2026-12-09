# Spec 7.6 – Lite bilde på oppskriftskortene

## Mål
Maja ønsket et lite bilde mellom oppskriftsnavnet og hjertet på hvert kort, det samme bildet som er lastet opp i oppskriften.

## Løsning
- `RecipeSummary` har `photoId` (fra `selectSavedSummaries`), så alle kortlister får det.
- `/bilde/<id>?storrelse=liten` gir et utsnitt på 240 × 180 px (4:3, `makeThumbnail`), laget ved behov og holdt av nettleseren (`private, immutable`). Bare ett bilde lagres per oppskrift. Samme tilgangssjekk som det store bildet.
- `RecipeCard`: teksten i en egen kolonne, bildet på samme linje til høyre for den, hjertet som før. Bildet er 4:3 og like høyt som teksten (høyst 104 px høyt): rammen strekkes til tekstens høyde, og bildet ligger absolutt i den, så kortet aldri blir høyere enn uten bilde. Første utgave (72 px, så 56 px) gjorde kortene høyere eller bildet lite; Maja ønsket større bilde uten høyere kort, og deretter litt bredere (4:3 i stedet for kvadratisk). Bildet er pynt (tom alt-tekst), siden tittelen står i lenken.

## Tester
`RecipeCard.test.tsx`, `photo-processing.test.ts` (`makeThumbnail`), `photo-service.test.ts` (lite utsnitt, tilgang, `photoId` i listen), `route.test.ts`, oppsummeringstester i repositoriene, e2e (bildet lastes på kortet i Oppskrifter).

## Review Triage Log
- Det lille bildet lages på nytt for hver nettleser som ikke har det; med 240 × 180 px tar det noen millisekunder. Lagres eventuelt som egen fil senere om listene blir store.
