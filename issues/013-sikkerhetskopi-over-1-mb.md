# 013 – Sikkerhetskopier over 1 MB kunne ikke importeres

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-02, sikkerhetsgjennomgang (Story 7.1) |
| **Løst** | 2026-12-02 (Story 7.1) |
| **Område** | lagring |
| **Alvorlighet** | middels |

## Hva skjedde
Siden for sikkerhetskopi sier at filen kan være opptil 5 MB (`BACKUP_MAX_BYTES`). Next.js godtar bare 1 MB i en Server Action som standard, så filer mellom 1 og 5 MB stoppet med en uventet feil i stedet for å importeres.

## Hvordan gjenskape
1. Eksporter en stor samling (over 1 MB), og importer filen igjen.

## Årsak
Grensen i appen ble satt uten å sjekke rammeverkets egen grense.

## Løsning / hva kan endres
`experimental.serverActions.bodySizeLimit` er satt til `6mb` i `next.config.ts`. En test sjekker at grensen er større enn `BACKUP_MAX_BYTES`.

## Lærdom / prompt
Når appen setter en grense, sjekk at rammeverket ikke har en lavere. Dekket av `src/next-config.test.ts`.
