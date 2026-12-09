# Spec 7.4 – Ny oppskriftsside

## Mål
Maja ville ha all info samlet øverst og bildet synlig, med Rema 1000s oppskriftssider som forbilde. Siden skal følge designsystemet fra 7.3.

## Endringer
- **Toppen (`RecipeView`):** bilde → tittel (32–44 px, Young Serif) → infolinje (kilde, utbytte, tid) → verktøylinje → språkvelger.
- **Verktøylinjen:** Kokemodus som fylt hovedknapp; Rediger, Legg til/Bytt/Fjern bilde og «Mer» som like knapper med kant (`--color-control-border`, 3,4:1). «Mer» (`ToolbarMore`, bygget på `<details>`) har Lag egen variant og Skriv ut; lukkes ved klikk utenfor og med Esc (fokus tilbake). Hjelpeteksten for bilder er skjult visuelt, men lest opp.
- **Ingredienskortet:** porsjonsvelgeren (eller «Oppgi antall porsjoner») rett under overskriften, valget av mål nederst.
- **Deloverskrifter** (ingredienser og steg): sennepsgul markering (`--color-highlight`), ikke versaler.
- **Stegnummer:** Young Serif, 22 px, aksentfarge.
- **Rutenett fra 768 px:** ingredienser 2/5 og steg 3/5; vurdering og merkelapper til venstre og notater til høyre på egen rad; forslag under. På mobil er rekkefølgen som før (forslag mellom ingredienser og steg, UX-DR15).

## Tester
`RecipeView.test.tsx` (rekkefølge, porsjonsvelger i ingredienskortet), `IngredientList.test.tsx` (tabulatorrekkefølge), `ToolbarMore.test.tsx`, e2e (Skriv ut og Lag egen variant via «Mer»). Skjermbilder 390 og 1280 px, lys og mørk.

## Review Triage Log
- Første utkast ga et stort hull mellom vurdering og merkelapper på stor skjerm (ekstra høyde fordelt på begge radene); rettet med `grid-template-rows: auto 1fr`.
- På mobil med bilde blir verktøylinjen to rader (Kokemodus, Rediger, Bytt bilde / Fjern bilde, Mer). Akseptert; uten bilde er den én rad.
