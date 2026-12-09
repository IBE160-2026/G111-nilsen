# Spec 7.5 – Egne bilder i oppskriftene

## Mål
Maja vil kunne laste opp et bilde som viser hva man lager. Bilder fra kildesidene (Tine, Matprat …) ble vurdert, men Maja valgte å følge NFR-7 (ingen bilder fra kilden) og bare ha egne bilder.

## Beslutninger
- **Lagring:** filer på disk i `config.photoDir` (`PHOTO_DIR`, ellers `bilder/` ved databasen), ikke i SQLite. Kolonnen `recipes.photo_id` (migrasjon 0020) peker til fila. Port `PhotoStore` og adapter `file-photo-store.ts` (AD-5).
- **Behandling (`photo-processing.ts`, sharp):** typen avgjøres av de første bytene (JPEG/PNG/WebP), maks 10 MB og 50 MP, `rotate()` etter EXIF-orientering, lengste side 1600 px, WebP kvalitet 80. Sharp tar ikke med metadata, så EXIF/GPS fjernes. `sharp` er lagt til som direkte avhengighet (samme versjon som Next allerede brukte).
- **Tilgang:** opplasting og fjerning krever innlogging og eierskap. `/bilde/<id>` viser bildet for den som kan se en oppskrift med det (`canViewRecipe`, også delte samlinger); ellers 404. `Cache-Control: private, immutable` (ny id ved bytte).
- **Kopier og søppel:** kopier deler samme bilde; «Nylig slettet» tar vare på `photoId`. Filer slettes først når ingen oppskrift eller søppel bruker dem: ved bytte/fjerning med en gang, ellers ved den timevise ryddingen (`purgeOrphanPhotos`, eldre enn 1 t).
- **Sikkerhetskopi:** bildet er ikke med, og `photoId` i en importert fil ignoreres.
- **iPhone:** HEIC støttes ikke av sharp, men iOS gjør bildet om til JPG når siden bare godtar JPG, PNG og WebP.
- **Grense i Next:** `bodySizeLimit` 11 MB (bilde 10 MB + skjema).

## Tester
`photo-processing.test.ts` (type, størrelse, pikselgrense, EXIF/GPS fjernes, orientering), `file-photo-store.test.ts` (id-er, sti ut av mappen), `photo-service.test.ts` (eierskap, innlogging, bytte, kopier, deling, søppel, rydding), `actions.test.ts`, `route.test.ts`, `RecipeView.test.tsx`, `PhotoControls.test.tsx`, `backup-service.test.ts`, e2e «eget bilde … er privat».

## Review Triage Log
- Første utkast leste `photo_id` med rå SQL i tjenesten; flyttet til `findRecipePhotoId` i repositoriet.
- `npm install sharp` fjernet `"gypfile": false` i låsefila igjen (issue 004); satt tilbake, `lockfile.test.ts` dekker det.
- En test i `actions.test.ts` lot innlogget bruker stå som en annen bruker; testgruppen for bilder nullstiller nå brukeren selv.
- Bildet vises i 7.5 over tittelen; plasseringen og resten av siden gjøres om i 7.4.
