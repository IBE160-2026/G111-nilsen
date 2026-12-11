# 887 – Uavhengig gjennomgang og rettinger (Story 7.13)

## Oppgave
Gjøre en uavhengig gjennomgang i etterkant av de viktigste delene, siden de fleste stories i Epic 6 og 7 bare fikk egen gjennomgang, og rette det som holder. Også: «unser» endret til «ounces (oz)», og teksten under handlelistebildet i README rettet.

## Plan
Tre separate agenter (kontoer og innlogging; tilgang og deling; bilder og import) som bare leser og verifiserer funnene sine. Sjekke hvert funn på nytt, rette med test, dokumentere resten.

## Resultat
- 12 funn: 2 middels (punkt-segmenter i omdirigering, lang e-post i innlogging), resten lave. Ingen funn i import fra lenke og ingen andre IDOR-feil.
- 9 rettet med tester, 3 dokumentert og utsatt (utestengning, scrypt-parametre, `bodySizeLimit`).
- `issues/015`–`018`, oppdatert `docs/sikkerhet.md`, triagelogg i `spec-7-13`.
- 175 filer og 3386 tester grønne, e2e grønne.

## Åpne punkter
- De tre utsatte punktene står i `deferred-work.md` og betyr mest hvis appen legges på nett.
