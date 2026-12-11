# 888 – Felles ordmatching (Story 7.12)

## Oppgave
Kodeforbedringen fra lista over det som gjenstår: én felles ordmatching i domenet (tiltak A5).

## Plan
Kartlegge de fem stedene som matcher ingrediensnavn, lage felles byggesteiner, bytte over uten å endre oppførselen, og låse forskjellene som er med vilje i en test.

## Resultat
- `src/domain/word-match.ts` med byggesteinene; `convert-units`, `step-ingredients`, `suggest-for-recipe`, `apply-suggestions` og `pantry-match` bruker dem.
- Ingen endring for brukeren. 174 filer og 3372 tester grønne (16 nye), e2e grønne.
- Tiltak A5 er lukket i sprintstatus, retrospektiven for Epic 6 og `deferred-work.md`; arkitekturen har fått en konvensjon for ordmatching.

## Åpne punkter
- Handlelisten slår fortsatt ikke sammen beslektede navn («mel» og «hvetemel»); det står i `deferred-work.md` og er en funksjonsendring, ikke en kodeforbedring.
