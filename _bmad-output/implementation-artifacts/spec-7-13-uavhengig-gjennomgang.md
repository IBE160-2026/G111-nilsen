# Spec 7.13 – Uavhengig gjennomgang og rettinger

## Mål
Arbeidsrutinen sier tre uavhengige gjennomganger per story, men 40 av 52 specer i Epic 6 og 7 hadde bare egen gjennomgang (retrospektiven for Epic 6, P4). Gjør en uavhengig gjennomgang i etterkant av de delene der en feil koster mest, og rett det som holder.

## Slik ble det gjort
Tre separate agenter, uten kjennskap til koden eller til tidligere gjennomganger, fikk hvert sitt område og beskjed om bare å lese, verifisere hvert funn mot koden og gi alvor, fil og linje, et konkret scenario og forslag til retting:
1. Kontoer, økter og innlogging.
2. Tilgang mellom kontoer (alle Server Actions og sider) og deling.
3. Egne bilder og import fra lenke (SSRF).

Hvert funn ble så sjekket på nytt mot koden før det ble rettet.

## Review Triage Log

| # | Område | Funn | Alvor | Vurdering | Hva ble gjort |
|---|---|---|---|---|---|
| 1 | Innlogging | `safeNextPath` slapp gjennom punkt-segmenter («/..//evil.no»), som blir `//evil.no` | middels | Bekreftet med `new URL` i node | Rettet: normalisert sti returneres og avvises hvis den begynner med «//» (issue 015) |
| 2 | Innlogging | Ugyldig, svært lang e-post ble nøkkel i telleren og ble liggende i minnet | middels | Bekreftet i koden; registrering sjekket e-post, innlogging ikke | Rettet: e-posten sjekkes før tellerne (issue 016) |
| 3 | Innlogging | Første adresse i `x-forwarded-for` kan velges av klienten også bak nginx; dokumentet lovet for mye | lav–middels | Bekreftet | Rettet: bakerste adresse (`clientAddress`), og dokumentet sier hva mellomtjeneren må gjøre (issue 018) |
| 4 | Innlogging | Hvem som helst kan holde en kjent e-post utestengt med 10 feil passord per kvarter | lav | Riktig; en avveining | Dokumentert under «Kjente begrensninger» i `docs/sikkerhet.md`, med forslag til bedre løsning |
| 5 | Innlogging | scrypt-parametrene lagres ikke i hashen | lav | Riktig | Dokumentert; utsatt (`deferred-work.md`) |
| 6 | Deling | Den det deles med, kunne se eierens ulagrede importer | lav | Bekreftet av agenten med en midlertidig test, og av ny test | Rettet: delt lesing krever lagret oppskrift (issue 017) |
| 7 | Deling | Redigeringssiden ble vist for en delt oppskrift (lagring ble stoppet) | lav | Bekreftet | Rettet: siden krever `canAccessRecipe` og gir 404 (issue 017) |
| 8 | Bilder | Midlertidig fil ble liggende når skriving feilet | lav | Riktig | Rettet: fila slettes ved feil |
| 9 | Bilder | Én fil som ikke kunne slettes eller leses, stoppet hele ryddingen | lav | Riktig | Rettet: feil per fil logges, ryddingen fortsetter |
| 10 | Bilder | Bytte av bilde ga feilmelding hvis den gamle fila ikke kunne slettes, selv om databasen var oppdatert | lav | Riktig | Rettet: slettefeil logges, handlingen lykkes, ryddingen tar fila senere |
| 11 | Bilder | Lesefeil eller skadet fil i `/bilde/<id>` ga ubehandlet 500 uten egne hoder | lav | Riktig | Rettet: 500 med `no-store`, og feilen logges |
| 12 | Bilder | `bodySizeLimit` 11 MB gjelder alle Server Actions, også uten innlogging | lav | Riktig; først viktig ved hosting | Dokumentert i `docs/sikkerhet.md`; flytting av opplastingen til egen rute er utsatt |

Gjennomgangen fant ingen funn i import fra lenke (SSRF, omdirigeringer, 2 MB, tidsavbrudd, JSON-LD), og ingen andre IDOR-feil i de over 60 handlingene og sidene som ble sjekket.

## Endringer
- `src/lib/account-input.ts`: `safeNextPath` returnerer normalisert sti.
- `src/server/services/auth-service.ts`: `logIn` sjekker e-posten før tellerne.
- `src/server/client-address.ts` (ny) og `src/server/session.ts`: bakerste adresse i `x-forwarded-for`.
- `src/server/services/recipe-service.ts` og `recipe-repository.ts` (`findRecipeOwner` gir `savedAt`): delt lesing krever lagret oppskrift.
- `src/app/oppskrift/[id]/rediger/page.tsx`: krever `canAccessRecipe`.
- `src/server/adapters/file-photo-store.ts`, `src/server/services/photo-service.ts`, `src/app/bilde/[id]/route.ts`: feilhåndtering.
- `docs/sikkerhet.md`: oppdatert; `issues/015`–`018`.

## Tester
Nye tester i `account-input.test.ts` (punkt-segmenter), `auth-service.test.ts` (ugyldig e-post), `client-address.test.ts`, `share-service.test.ts` (ulagret import), redigeringssidens `page.test.tsx` (delt oppskrift), `photo-service.test.ts` (slettefeil ved bytte og i ryddingen) og `bilde/[id]/route.test.ts` (lesefeil). 175 filer og 3386 tester grønne; e2e grønne.

Ikke testet automatisk: at den midlertidige fila slettes når skriving feiler (krever å fremprovosere en diskfeil); dekket av kodegjennomgang.
