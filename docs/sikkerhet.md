# Sikkerhet i RecipeMate

Oversikt over hvordan appen er beskyttet, og hva som ikke er gjort ennå. Skrevet etter sikkerhetsgjennomgangen i Story 7.1 (2026-12-02). Feil som ble funnet, er beskrevet i `issues/012`–`014`. Oppdatert etter de uavhengige gjennomgangene i Story 7.13 (2026-12-11), se `issues/015`–`017`.

## Gjennomgått, og i orden

| Område | Hvordan det er løst | Hvor |
|---|---|---|
| Passord | scrypt med tilfeldig salt per bruker, sammenlignet i konstant tid. Passord lagres aldri i klartekst. | `src/server/services/auth-service.ts` |
| Innloggingsøkt | Tilfeldig token på 32 byte i en httpOnly-cookie med SameSite=Lax. Databasen har bare SHA-256 av tokenet, så en kopi av databasen gir ikke tilgang. Utløper etter 30 dager. Utlogging sletter økten. | `src/server/session.ts` |
| Hvem som har konto | Feil e-post og feil passord gir samme melding, og innlogging tar like lang tid uansett. | `auth-service.ts` |
| Tilgang til data | Alle Server Actions sjekker innlogget bruker. Oppskrifter sjekkes med `canAccessRecipe`, og databasespørringer for mapper, handlelister, ukemeny og «Har hjemme» filtrerer på `user_id`. En annens oppskrift gir «finnes ikke», så man ikke kan se at den finnes. | `src/app/**/actions.ts`, `src/server/db/repositories` |
| Deling | Delte samlinger gir bare lesetilgang og krever en godtatt invitasjon. Unntaket er handlelister (Story 7.14): den det deles med, kan krysse av i og lagre eierens lister, men bare med eierens lagrede oppskrifter, og ikke slette dem. Hver handling sjekker delingen på nytt (`canUseListsOf`). | `share-service.ts`, `shopping-list-service.ts`, `src/app/handleliste/actions.ts` |
| Henting av oppskrifter (SSRF) | Bare http/https. Adresser til egen maskin, private nett og skymetadata (127.0.0.0/8, 10/8, 192.168/16, 169.254/16, IPv6-varianter og mer) blokkeres. Sjekken skjer ved selve oppkoblingen, også etter hver omdirigering, så DNS-triks virker ikke. Maks 5 omdirigeringer, 10 sekunder og 2 MB. | `src/server/adapters/address-policy.ts`, `http-fetcher.ts` |
| XSS | React escaper all tekst, og `dangerouslySetInnerHTML` brukes ikke. Kildelenken vises bare som lenke når den er http/https. | `src/components` |
| CSRF | Next.js sjekker at Server Actions kommer fra samme side (Origin mot Host). Cookien er SameSite=Lax. | rammeverket |
| SQL-injeksjon | Alle spørringer går gjennom Drizzle med parametre, også de få som bruker `sql`-maler. | `src/server/db` |
| Innhold fra brukeren | Alt valideres med zod på serveren og har lengdegrenser, også sikkerhetskopier (maks 5 MB og 1000 oppskrifter). | `src/app/_shared`, `backup-service.ts` |
| Egne bilder (Story 7.5) | Opplasting krever innlogging og at du eier oppskriften. Filtypen avgjøres av innholdet, ikke navnet: bare JPEG, PNG og WebP (ikke SVG, som kan inneholde skript). Maks 10 MB og 50 millioner piksler (vern mot «dekompresjonsbomber»). Bildet tegnes på nytt som WebP uten metadata, så GPS-posisjon og kamerainfo forsvinner. Filnavnet er en tilfeldig id på 128 bit, og stien bygges bare av gyldige id-er. `/bilde/<id>` viser bildet bare for den som kan se en oppskrift med det, med `Cache-Control: private` og en CSP som hindrer kjøring; alle andre får 404. Sikkerhetskopier tar ikke med bilder, og en id i en importert fil ignoreres. | `photo-processing.ts`, `photo-service.ts`, `src/app/bilde/[id]/route.ts` |
| Hemmeligheter | `LLM_API_KEY` leses bare i `src/server/config.ts` og ligger aldri i repoet (`.env*` er utelatt). | `config.ts`, `.gitignore` |
| Avhengigheter | `npm audit --omit=dev` gir 0 sårbarheter. Funnene i full `npm audit` gjelder bare utviklingsverktøy (drizzle-kit, eslint), ikke appen som kjører. | `package.json` |

## Rettet i Story 7.1

- **Åpen omdirigering etter innlogging** (issue 012): `?neste=` kunne sende brukeren til en annen side. Nå godtas bare stier som fortsatt peker til appen.
- **Grense for innloggingsforsøk** (issue 014): 10 feil per e-post per kvarter, 30 forsøk per klient per kvarter og 10 forsøk på å lage konto per klient per time.
- **Sikkerhetshoder**: siden kan ikke legges i en ramme på en annen side (`frame-ancestors 'none'`, `X-Frame-Options`). Nettleseren gjetter ikke filtype (`nosniff`), og skjemaer kan bare sendes til appen selv (`form-action 'self'`). `X-Powered-By` er fjernet.
- **Sikkerhetskopier mellom 1 og 5 MB** (issue 013) kan nå importeres.

## Rettet i Story 7.13 (uavhengig gjennomgang)

- **Punkt-segmenter i `?neste=`** (issue 015): «/..//evil.no» ble til «//evil.no». Nå brukes stien slik nettleseren leser den, og den avvises hvis den begynner med «//».
- **Lang e-post ved innlogging** (issue 016) kunne fylle minnet. Nå sjekkes e-posten før den brukes i tellerne.
- **Delt samling** (issue 017): den det deles med, ser bare lagrede oppskrifter, og redigeringssiden gir 404.
- **Klientadressen** (issue 018) er nå den bakerste adressen i `x-forwarded-for`.
- **Bilder:** feil ved skriving, sletting og lesing logges og stopper ikke resten; bilderuten svarer 500 med `no-store` ved en skadet fil.

## Kjente begrensninger (bevisst ikke gjort)

- **Henting uten innlogging**: man kan hente og se oppskrifter uten konto. De har ingen eier og slettes etter 24 timer. Fordi id-ene er fortløpende tall, kan andre åpne slike oppskrifter. Det gjelder bare oppskrifter fra offentlige nettsider, ikke egne oppskrifter eller notater, som krever innlogging.
- **«Lag konto» og invitasjoner** sier fra når en e-post allerede har konto. Det er et vanlig kompromiss for at skjemaet skal være forståelig.
- **Tellerne ligger i minnet**: grensene nullstilles ved omstart og gjelder én server. Det passer til appen slik den kjører i dag (én prosess med SQLite).
- **Klientens adresse** er den bakerste adressen i `x-forwarded-for` (fra Story 7.13; før var det den første, som klienten kunne velge selv bak en mellomtjener). Uten en mellomtjener foran appen kan en klient fortsatt sette headeren selv og slippe unna grensen per klient. Grensen per e-post gjelder likevel.
- **Utestengning:** den som kjenner en e-post, kan sende 10 feil passord hvert kvarter, og da kommer heller ikke eieren inn med riktig passord. Det er prisen for at grensen per e-post virker selv når klientadressen kan forfalskes. En bedre løsning er å telle per e-post og klient i tillegg og ha en høyere grense per e-post alene.
- **Store forespørsler:** grensen for innholdet i Server Actions er 11 MB for alle handlinger, fordi bildeopplasting og sikkerhetskopier trenger det. Også handlinger uten innlogging, som innlogging og import fra lenke, leser derfor opptil 11 MB før de sjekker noe. Før publisering bør bildeopplastingen flyttes til en egen rute med egen grense.
- **scrypt-parametrene** (standardverdiene N=2^14, r=8, p=1) lagres ikke i passord-hashen. Skal kostnaden økes senere, må formatet få med parametrene, så gamle hasher fortsatt kan sjekkes.
- **Secure-cookie** settes når forespørselen kom over https (`x-forwarded-proto`). Ved publisering må mellomtjeneren sende denne.
- **Ingen streng `script-src`**: Next.js legger inn egne skript i siden, og en streng policy krever nonce per forespørsel.
- **Språkmodellen** får tekst fra nettsider. Svarene valideres med zod og vises bare som tekst, og bare for den som ba om dem.
- **Ingen grense for antall rader per bruker** (mapper, «Har hjemme», avkrysninger). Hver rad har lengdegrense.

## Før appen får en offentlig adresse

1. Kjør bak https, med én mellomtjener som legger klientens adresse bakerst i `x-forwarded-for` (eller overskriver headeren) og setter `x-forwarded-proto`.
2. La `AUTH_CLIENT_LIMIT` være tom (grensen på). `off` er bare for e2e-testene.
3. Ta sikkerhetskopi av `data/recipemate.db` og `data/bilder/` jevnlig. Databasen inneholder passord-hasher og må ikke deles.
4. Vurder om henting uten innlogging fortsatt skal være mulig.
