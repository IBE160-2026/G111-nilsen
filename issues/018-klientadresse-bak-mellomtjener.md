# 018 – Klientadressen kunne velges av klienten også bak en mellomtjener

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-11, uavhengig gjennomgang (Story 7.13) |
| **Løst** | 2026-12-11 (Story 7.13) |
| **Område** | annet (innlogging) |
| **Alvorlighet** | lav |

## Hva skjedde
Grensene per klient brukte den første adressen i `x-forwarded-for`. En vanlig mellomtjener (for eksempel nginx) legger klientens adresse bakerst, etter det klienten selv har skrevet, så den første adressen kunne velges fritt. Da virket ikke grensene på 30 innlogginger og 10 nye kontoer per klient. `docs/sikkerhet.md` lovet at en mellomtjener ville løse det.

## Hvordan gjenskape
1. Kjør appen bak nginx med standardoppsett.
2. Send innloggingsforsøk med en ny `X-Forwarded-For` hver gang. Grensen per klient slår aldri inn.

## Årsak
Antakelsen om hvor mellomtjeneren legger adressen var feil. Funnet av en uavhengig gjennomgang (Story 7.13).

## Løsning / hva kan endres
Ny ren funksjon `clientAddress` bruker den bakerste adressen. `docs/sikkerhet.md` sier nå at mellomtjeneren må legge klientens adresse bakerst eller overskrive headeren, og at en klient uten mellomtjener fortsatt kan sette den selv (grensen per e-post gjelder uansett).

## Lærdom / prompt
Dokumenter hvilken mellomtjener koden antar. Dekket av `src/server/client-address.test.ts`.
