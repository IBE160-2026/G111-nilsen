# 012 – Åpen omdirigering etter innlogging

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-02, sikkerhetsgjennomgang (Story 7.1) |
| **Løst** | 2026-12-02 (Story 7.1) |
| **Område** | annet (innlogging) |
| **Alvorlighet** | middels |

## Hva skjedde
`safeNextPath` skulle bare slippe gjennom stier i appen etter innlogging. Den avviste «//evil.no» og «/\evil.no», men ikke «/<tab>/evil.no». Nettleseren fjerner tabulator og linjeskift i adresser, så stien ble «//evil.no», og brukeren havnet på en annen side.

## Hvordan gjenskape
1. Åpne `/logg-inn?neste=%2F%09%2Fevil.example`.
2. Logg inn. Før rettingen havnet man på `https://evil.example/`.

## Årsak
KI-generert kode sjekket kjente farlige mønstre i stedet for å sjekke resultatet. Nettleserens adresseregler (WHATWG URL) fjerner tegn som sjekken ikke tok høyde for.

## Løsning / hva kan endres
Kontrolltegn, mellomrom og «\» avvises, og stien leses som en adresse mot en fast opprinnelse. Peker den et annet sted, brukes forsiden.

## Lærdom / prompt
Sjekk resultatet slik nettleseren leser det, ikke en liste over farlige mønstre. Dekket av enhetstester i `src/lib/account-input.test.ts` og e2e-testen «Sikkerhet: …».
