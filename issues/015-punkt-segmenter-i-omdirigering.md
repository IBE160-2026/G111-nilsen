# 015 – Punkt-segmenter ga åpen omdirigering etter innlogging

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-11, uavhengig gjennomgang (Story 7.13) |
| **Løst** | 2026-12-11 (Story 7.13) |
| **Område** | annet (innlogging) |
| **Alvorlighet** | middels |

## Hva skjedde
`safeNextPath` godtok `?neste=/..//evil.no`, `/.//evil.no` og `/%2e%2e//evil.no`. Strengen begynner med én «/» og peker til appen når den leses som adresse, men nettleseren gjør stien om til `//evil.no`, som er en adresse til en annen side. Rettingen i issue 012 dekket tabulator og «\», men ikke punkt-segmenter.

## Hvordan gjenskape
1. Åpne `/logg-inn?neste=/..//evil.no`.
2. Logg inn. Omdirigeringen går til stien `//evil.no`.

## Årsak
Sjekken så på adressen nettleseren ville lest, men returnerte den opprinnelige strengen i stedet for den normaliserte stien. Funnet av en uavhengig gjennomgang (Story 7.13), ikke av egen gjennomgang i 7.1.

## Løsning / hva kan endres
`safeNextPath` returnerer nå stien slik nettleseren leser den (`pathname + search + hash`), og avviser den hvis den da begynner med «//». Ufarlige punkt-segmenter («/a/../oppskrifter») gir stien nettleseren uansett ville gått til.

## Lærdom / prompt
Sikkerhetssjekker må gjelde det som faktisk brukes, ikke en kopi av inndataene. Dekket av nye tilfeller i `src/lib/account-input.test.ts`.
