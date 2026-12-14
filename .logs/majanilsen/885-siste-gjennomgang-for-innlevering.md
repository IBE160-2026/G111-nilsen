# 885 – Siste gjennomgang før innlevering

**Dato:** 2026-12-14

## Oppgave
Se over applikasjonen en siste gang før innlevering, slik sensor vil møte den.

## Hva som ble sjekket
- Mac-en og GitHub var like (`d847485`), uten ulagrede eller usporede filer.
- Ren klone fra GitHub: `npm ci` (Node 22), typekontroll, lint og `format:check` rene.
- Vitest: 175 filer og 3402 tester grønne. Ende-til-ende: 68 av 68 grønne (bygg, begge bredder, tilgjengelighet). Arbeidskopien var fortsatt ren etter alle kjøringene.
- `npm run dev` uten `.env`: databasen opprettes av seg selv, og alle hovedsidene svarer.
- `npm audit --omit=dev`: 0 funn. De 4 moderate funnene i `drizzle-kit` (utviklingsverktøy) står allerede i README og `deferred-work.md`.
- Ingen hemmeligheter i hele git-historikken, ingen `.env` utenom `.env.example`, ingen filer over 500 kB, ingen TODO eller `console.log` i koden. Alle 18 issues er løst.
- Koden for delt handleliste (7.14) gjennomgått på nytt: tilgang sjekkes på serveren i alle handlinger, og bare eieren kan slette.

## Rettet
- README oppga 3386 tester; riktig tall er 3402.

## Åpne punkter
- Lagres en handleliste på nytt med samme navn, beholdes avkrysningene fra før. Det er nyttig når listen endres mens man handler, men en ny ukes liste med samme navn kan starte med varer krysset av. Ikke endret; tas opp med Maja.
- Antall avkrysninger per uke og per lagret liste har ingen øvre grense (samme som før 7.14). Lav risiko lokalt.
