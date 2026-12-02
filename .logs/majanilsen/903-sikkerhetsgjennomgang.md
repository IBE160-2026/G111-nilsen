# 903 – Sikkerhetsgjennomgang (Story 7.1)

## Oppgave
Maja ba Claude velge det viktigste å gjøre med en sterk modell. Valget ble en sikkerhetsgjennomgang av hele appen før den får en offentlig adresse.

## Plan
Gå gjennom innlogging, tilgangssjekk, henting fra nettet, XSS/CSRF/SQL, validering, avhengigheter og HTTP-hoder. Rette de viktigste funnene og dokumentere resten.

## Resultat
- Rettet åpen omdirigering etter innlogging (issue 012), la inn grense for innloggingsforsøk og nye kontoer (issue 014), sikkerhetshoder, og import av sikkerhetskopier over 1 MB (issue 013).
- `npm audit fix` rettet 8 funn i utviklingsverktøy (et kritisk); appen selv har 0.
- Ny oversikt: `docs/sikkerhet.md`. Ny Epic 7 i planen.
- 165 filer og 3300 tester grønne, 60 e2e grønne, build grønn.

## Åpne punkter
- Ueide importer kan åpnes via fortløpende id (lav; dokumentert).
- Streng `script-src` (CSP med nonce) ikke innført.
- Før publisering: https og mellomtjener som setter `x-forwarded-for`/`x-forwarded-proto`.
