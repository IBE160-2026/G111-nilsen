# Spec 7.12 – Felles ordmatching i domenet

## Mål
Tiltak A5 fra retrospektiven for Epic 5 (funn K2): ingrediensnavn ble matchet på fem litt ulike måter, hver med egen splitting og egne regulære uttrykk. Gjør byggesteinene felles uten å endre hva appen gjør.

## Kartlegging før endringen
| Modul | Hva den matcher | Regel |
|---|---|---|
| `convert-units` (`gramsPerDl`) | Ingrediensnavn mot kjente varer | Helt ord, eller sammensatt ord som slutter på en av `COMPOUND_KEYS`; `karamel` er unntatt |
| `step-ingredients` (`ingredientsForStep`) | Ingrediensnavn mot stegtekst | Bøyning («melken»), sammensatte ord begge veier, også bøyd («melet» for «hvetemel»), minst 3 tegn |
| `suggest-for-recipe` (`word`) | Stammer mot tittel, ingredienser og steg | Ord som begynner med stammen, eller slutter med den |
| `apply-suggestions` (`stepMatches`) | Stammer mot stegtekst | Ord som begynner med stammen (samme regel som over, egen kopi) |
| `pantry-match` (`matchPantry`) | «Har hjemme» mot ingrediensnavn | Hele ord (med tall), og «mel» også som siste del av et sammensatt ord |

## Løsning
- Ny modul `src/domain/word-match.ts` med `normalizeText`, `splitWords` (med eller uten tall), `hasWordStartingWith`, `hasWordEndingWith` (stammen tolkes ikke som regulært uttrykk), `isCompoundEndingIn` (med minste lengde), `INFLECTION_ENDINGS`, `isInflectionOf` og `stemsWithoutEnding`.
- `normalizeSearch` i `filter-collection` bruker `normalizeText`.
- De fem modulene bruker byggesteinene. Politikken (hvilke ord som kan være siste del av et sammensatt ord, unntak, minste lengde) ligger fortsatt i hver modul, men er nå uttrykt med de samme funksjonene. Den doble regelen i `suggest-for-recipe` og `apply-suggestions` er én funksjon.
- Inndatarensing som beholder store bokstaver (mappenavn, merkelapper, «Har hjemme», e-post) er utenfor; det er ikke matching.

## Tester
- `word-match.test.ts`: 14 tester for byggesteinene, og en tabell som låser forskjellene som er med vilje: «hvetemel» regnes om som mel men «karamel» ikke; «melet» og «mel» i et steg viser til «hvetemel»; «mel» hjemme passer til «hvetemel», men «melk» ikke til «kokosmelk».
- Alle eksisterende tester er uendret og grønne: 174 filer og 3372 tester. E2e grønne.

## Review Triage Log
Egen gjennomgang.
- Funnet og rettet i egen test: «melis» har samme gram per dl som mel (60), så testen sammenlignet feil ting; byttet til «karamel», som er unntatt med vilje.
- Valgt: ikke slå sammen politikken til én regel. Det ville endret hva brukeren ser (for eksempel om «olivenolje» regnes som «olje» hjemme), og Maja har bestemt de reglene i 6.27b.
- `splitWords` i `step-ingredients` slår nå også sammen mellomrom før splitting; det påvirker ikke hvilke ord som kommer ut.
