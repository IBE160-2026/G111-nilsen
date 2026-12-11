# 016 – En svært lang «e-post» ved innlogging ble liggende i minnet

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-11, uavhengig gjennomgang (Story 7.13) |
| **Løst** | 2026-12-11 (Story 7.13) |
| **Område** | annet (innlogging) |
| **Alvorlighet** | middels |

## Hva skjedde
Innlogging sjekket ikke e-posten før den ble brukt som nøkkel i telleren for feil passord. En forespørsel med flere MB tekst i e-postfeltet la hele teksten i minnet, og den ble liggende. Mange slike forespørsler kunne fylle minnet og stoppe serveren, eller skyve ut andres tellere.

## Hvordan gjenskape
1. Send innloggingsskjemaet med en e-post på flere MB og feil passord, mange ganger.
2. Minnebruken i serverprosessen vokser og går ikke ned.

## Årsak
Registrering sjekket e-posten (`isValidEmail`), men innlogging gjorde det ikke. Funnet av en uavhengig gjennomgang (Story 7.13).

## Løsning / hva kan endres
`logIn` sjekker e-posten først. En ugyldig e-post blir aldri nøkkel i tellerne, gjør samme passordberegning som ellers (så svartiden ikke avslører noe) og gir «feil e-post eller passord». Forsøket teller fortsatt for klienten.

## Lærdom / prompt
Alle veier inn til en teller i minnet må ha en grense på nøkkelen. Dekket av en ny test i `auth-service.test.ts`.
