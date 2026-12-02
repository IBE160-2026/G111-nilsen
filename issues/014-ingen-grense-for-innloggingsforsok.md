# 014 – Ingen grense for innloggingsforsøk

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-02, sikkerhetsgjennomgang (Story 7.1) |
| **Løst** | 2026-12-02 (Story 7.1) |
| **Område** | annet (innlogging) |
| **Alvorlighet** | middels |

## Hva skjedde
Man kunne prøve passord i det uendelige. Hver sjekk bruker scrypt (tung beregning), så mange forsøk gjorde også serveren treg.

## Hvordan gjenskape
1. Send innloggingsskjemaet med feil passord mange ganger på rad.

## Årsak
Story 5.13 (innlogging) hadde ikke grenser med i akseptkriteriene.

## Løsning / hva kan endres
Ny teller i minnet (`src/server/rate-limit.ts`): 10 feil per e-post per kvarter, 30 forsøk per klient per kvarter og 10 forsøk på å lage konto per klient per time. Over grensen sjekkes ikke passordet, og brukeren får «For mange forsøk på kort tid». Kjører appen på flere servere, må tellingen flyttes til databasen.

## Lærdom / prompt
Innlogging trenger grenser fra start. Dekket av `src/server/rate-limit.test.ts`, `auth-service.test.ts` og `account-actions.test.ts`.
