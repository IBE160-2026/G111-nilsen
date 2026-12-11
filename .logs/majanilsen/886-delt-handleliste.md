# 886 – Delt handleliste (Story 7.14, FR-42)

**Dato:** 2026-12-11

## Hva jeg ba om
Dele handlelister. Jeg valgte:
- både handlelisten for uka og de lagrede listene
- med dem jeg deler samlingen med
- de kan se, krysse av og endre
- avkrysningene skal komme fram av seg selv etter noen sekunder

## Hva som ble gjort
- Ny tabell `list_checks` (migrasjon 0021), så lagrede lister husker avkrysningene. Det gjelder alle lister, ikke bare delte.
- `canUseListsOf` i `shopping-list-service`: eieren selv, eller en som har godtatt delingen. Alle handlinger på handlelisten tar nå en eier og sjekker tilgangen på serveren.
- «Delt med deg» nederst på Handleliste, med lenker til eierens uke og lagrede lister (`/handleliste?eier=…`).
- Mottakeren kan krysse av, velge oppskrifter og porsjoner og lagre listen hos eieren. Bare eieren kan slette.
- `ShoppingList` henter avkrysningene hvert 5. sekund mens fanen er synlig, uten å overskrive en avkrysning som ikke er lagret ennå.
- Eieren ser «Delt med …» over listen.
- Hver bruker har sin egen «Har hjemme».

## Feil underveis
- e2e: `getByRole("alert")` traff Next sin tomme rute-annonsør. Testen ser nå etter teksten.
- e2e: en mottaker uten egne oppskrifter fikk ikke beskjed når delingen var avsluttet. Rettet i siden, med ny test.
- Migrasjonstestene trengte den nye migrasjonen i listen og `drop table list_checks`.

## Dokumenter
PRD (FR-42 bygget, §4.8 med konsekvenser), epics.md, ARCHITECTURE-SPINE (AD-12 og kapabilitetskartet), EXPERIENCE.md, product-brief.md, README, klarhetssjekken, sprint-status, `docs/sikkerhet.md` og spec 7.14.

## Sjekker
tsc, eslint og format:check rene. Vitest: 175 filer, 3402 tester. e2e: 68 tester (34 per bredde).
