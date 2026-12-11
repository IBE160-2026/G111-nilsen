# Spec 7.14 – Delt handleliste (FR-42)

## Intent
Kandidat FR-42 i PRD-en: to kontoer som deler samling, handler fra de samme listene. Maja valgte (2026-12-11): både ukas handleliste og lagrede handlelister; de man deler samlingen med; se, krysse av og endre; avkrysninger vises av seg selv etter noen sekunder.

## Frosset
- **Hvem:** en godtatt deling fra eier til mottaker (FR-38, `mayViewShared`) gir mottakeren tilgang til eierens handlelister. Delingen går én vei, som for samlingen. Ny hjelper `canUseListsOf(viewer, owner)`: eieren selv, eller en mottaker med godtatt deling.
- **Hva:** eierens handleliste for en uke (bygget av eierens ukemeny) og eierens lagrede handlelister. Adressen er `/handleliste?eier=<id>` med `uke=` eller `liste=` som før.
- **Krysse av:** mottakerens avkrysninger lagres hos eieren (`week_checks` med eierens id, og ny tabell `list_checks` for lagrede lister), så begge ser det samme.
- **Avkrysning i lagrede lister (nytt for alle):** tabellen `list_checks` (`list_id`, `item_key`, unik per par; slettes med listen), migrasjon `0021`. Før ble avkrysninger i en lagret liste ikke husket.
- **Endre:** mottakeren kan velge oppskrifter og porsjoner og lagre listen; den lagres hos eieren. Bare eierens lagrede oppskrifter kan velges (de som vises i den delte samlingen), så eieren alltid kan åpne listen. Ukemenyen endres ikke fra handlelisten, og lenken til ukemenyen vises ikke i en delt liste. Bare eieren kan slette en liste.
- **Oppdatering:** når en liste med avkrysninger er åpen og fanen er synlig, hentes avkrysningene hvert 5. sekund (`fetchChecks`). En vare som er krysset av lokalt og ikke er lagret ennå, overskrives ikke. Endringer i oppskrifter og porsjoner vises når siden lastes på nytt.
- **«Har hjemme»:** hver bruker har sin egen, også i en delt liste.
- **Tilgang:** alle nye og endrede handlinger validerer eier og liste med zod og sjekker `canUseListsOf` på serveren. Uten tilgang gir de `not_found`, og siden viser «Fant ikke handlelisten» og brukerens egen liste.
- **Eieren** ser en kort linje om at de man deler samlingen med, ser og krysser av i de samme listene.

## Utenfor denne storyen
Varsler, deling med noen som ikke har konto, felles «Har hjemme», at mottakeren kan endre eierens ukemeny, og live-oppdatering av oppskrifter og porsjoner.

## Tester
- `shopping-list-service.test.ts`: `canUseListsOf` (eier, godtatt, ventende og avsluttet deling), avkrysning i lagret liste (validering, ukjent liste) og `listSharedListOwners` (bare godtatte delinger).
- `handleliste/actions.test.ts`: mottaker krysser av i eierens uke og lagrede liste, lagrer listen hos eieren, får `not_found` uten deling, kan ikke slette eierens liste, og `fetchChecks` gir `null` uten tilgang. Lagring med en oppskrift som ikke er eierens, avvises.
- `ShoppingList.test.tsx`: avkrysninger hentes hvert 5. sekund, og en lokal avkrysning som ikke er lagret ennå, overskrives ikke.
- `handleliste/page.test.tsx`: «Delt med deg», delt uke og delt lagret liste, «Delt med …» hos eieren, og «Fant ikke handlelisten» uten deling, også for en bruker uten oppskrifter.
- `migrate.test.ts`, `client.test.ts`: migrasjon 0021.
- e2e `kjerneflyt.spec.ts`: «Versjon 2: delt handleliste – begge krysser av i samme liste» på begge bredder.

## Review Triage Log
| # | Funn | Beslutning |
|---|------|------------|
| 1 | Første e2e: `getByRole("alert")` traff Next sin tomme rute-annonsør. | Rettet: testen ser etter teksten. |
| 2 | Andre e2e: en mottaker uten egne oppskrifter så tom-tilstanden og fikk ikke beskjed om at den delte listen var borte. | Rettet i `page.tsx`, ny sidetest. |
| 3 | Bare eieren kan slette en lagret liste. | Bevisst: `deleteShoppingList` bruker innlogget bruker, så mottakeren får `not_found`. Testet. |
| 4 | «Har hjemme» er brukerens egen også i en delt liste. | Bevisst (Frosset). Felles «Har hjemme» er utenfor. |
| 5 | Endringer i oppskrifter og porsjoner vises først når siden lastes på nytt. | Godtatt: Maja ba om avkrysninger av seg selv; resten står under Utenfor. |
| 6 | Henting hvert 5. sekund skjer også for egne lister, ikke bare delte. | Godtatt: samme konto kan være åpen på mobil og PC, og det koster én liten forespørsel når fanen er synlig. |
| 7 | En mottaker kunne prøve å lagre en liste med oppskrifter som ikke er eierens. | Allerede dekket: `saveShoppingListRow` godtar bare eierens lagrede oppskrifter. Testet i `actions.test.ts`. |
