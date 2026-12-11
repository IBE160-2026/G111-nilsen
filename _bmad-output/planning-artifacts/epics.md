---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-RecipeMate-2026-11-04/prd.md
  - _bmad-output/planning-artifacts/prds/prd-RecipeMate-2026-11-04/addendum.md
  - _bmad-output/planning-artifacts/architecture/architecture-RecipeMate-2026-11-04/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-RecipeMate-2026-11-04/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-RecipeMate-2026-11-04/EXPERIENCE.md
---

# RecipeMate – oppdeling i epics og stories

## Oversikt

Dette dokumentet deler kravene fra PRD, UX (DESIGN.md og EXPERIENCE.md) og arkitektur inn i epics og stories som kan implementeres én og én. Krav-ID-ene (FR, NFR, AD, UX-DR) er de samme som i kildedokumentene, slik at hver story og commit kan spores tilbake.

## Kravoversikt

### Funksjonelle krav

- FR-1: Brukeren kan importere en oppskrift ved å lime inn en lenke til en kilde med oppskriftsdata (schema.org `Recipe`); tittel, kilde, porsjonsantall, ingredienslinjer med seksjoner og steg vises, norsk og engelsk, uten bilder.
- FR-2: Når import feiler (ugyldig lenke, siden kunne ikke hentes, ingen oppskrift funnet inkl. oversiktssider), vises en norsk feilmelding med årsak og tilbud om manuell innlegging; appen krasjer ikke.
- FR-3: Mangler eller er porsjonsantallet utolkbart, spør appen før skalering; vanlige formater tolkes («4 porsjoner», «Serves 6», liste); opprinnelig porsjonsantall kan alltid endres.
- FR-4: Manuell innlegging via skjema (tittel, porsjonsantall, ingredienser og steg én per linje) med samme tolking, visning, skalering og lagring som import; validering med forklarende meldinger.
- FR-5: Fast format: tittel, kilde som lenke, porsjonsvelger, ingredienser per seksjon, nummererte steg, forslag.
- FR-6: Utolkbare ingredienslinjer vises med originaltekst og skaleres ikke; linjer med mengde men uten navn vises og skaleres.
- FR-7: Brukeren velger antall porsjoner 1–50 med −/+ og inntasting; umiddelbar oppdatering; ugyldig verdi avvises; tilbakestill til opprinnelig.
- FR-8: Skaleringsregler (enhet beholdes, brøktegn innen 5 %, ellers én desimal med komma, udelelige rundes og merkes «ca.», g/ml over 100 til to gjeldende sifre, områder i begge ender, tekst uten tall uendret) med 10 eksempler som fasit.
- FR-9: Tolking av mengder (heltall, desimal med komma/punktum, brøk, brøktegn, blandet tall, områder, enhet uten mellomrom) og norske og engelske enheter.
- FR-10: Brukeren kan be om 1–3 forslag på norsk, knyttet til oppskriften, med begrunnelse; feil eller ugyldig svar gir melding uten å påvirke resten.
- FR-11: Brukeren kan ta i bruk eller hoppe over forslag; valgte forslag lagres og vises merket; kan fjernes; ingredienser og steg endres ikke.
- FR-12: Uten nøkkel gir appen eksempelforslag merket som eksempler; hele kjerneflyten virker uten nøkkel.
- FR-13: Lagre og slette oppskrifter (med bekreftelse); lagret etter omstart, inkl. sist valgte porsjonsantall og valgte forslag; duplikat-import gir beskjed og lenke.
- FR-14: Mapper: opprette, gi nytt navn (1–40 tegn, unikt uten hensyn til store/små bokstaver), slette (oppskrifter blir liggende uten mappe); en oppskrift i maks én mappe.
- FR-15: Favoritter: markere/avmarkere uavhengig av mappe; egen visning; synlig i oppskrift og lister.
- FR-16: Finne igjen: samlingen, én mappe og favoritter, sist lagret/åpnet først, med tittel, kilde og favorittmerke; tomme visninger forklarer og gir vei videre.
- FR-17: Avkrysning av ingredienslinjer og steg under matlaging; påvirker ikke skalering; lagres ikke.
- FR-18: Redigere tittel, opprinnelig porsjonsantall, ingredienser og steg i en lagret oppskrift med samme skjema og tolking som FR-4 (lagt til 2026-11-09).
- FR-19 til FR-27 (versjon 2, lagt til 2026-11-10, se `sprint-change-proposal-2026-11-10.md` og PRD §4.6): halve porsjoner og glidebryter (FR-19), søk og filtrering (FR-20), kokemodus (FR-21), velge mål dl/gram (FR-22), handleliste (FR-23), «Har hjemme» (FR-24), forslag som passer oppskriften uten nøkkel (FR-25), forslag i oppskriften (FR-26), kontoer og egne oppskrifter (FR-27).
- FR-28 til FR-38 og FR-43 (Epic 6, PRD §4.7): forslag i ingredienslisten (FR-28), tid (FR-29), notater og sist laget (FR-30), ukemeny (FR-31), tidtaker (FR-32), utskrift (FR-33), organisering (FR-34), finne noe å lage (FR-35), import og eksport (FR-36), mobil (FR-37), deling (FR-38) og forside (FR-43). FR-39 og FR-41 er kandidater, og FR-40 er «ikke nå». FR-42 (delt handleliste) ble bygget i Story 7.14.
- FR-44 til FR-46 (lagt til 2026-12-11 etter klarhetssjekken, PRD §4.8): statistikk (FR-44), oversette engelske oppskrifter til norsk (FR-45) og egne bilder (FR-46).

### Ikke-funksjonelle krav

- NFR-1: Kjøres lokalt etter README med Node.js og npm, uten databaseserver, betalte kontoer eller nøkler; kjerneflyten virker uten nøkkel.
- NFR-2: Import testes mot lagrede testsider, forslag mot lagrede eksempelsvar; alle FR-8-eksempler er automatiske tester.
- NFR-3: Henting avbrytes etter 10 s; skalering uten merkbar forsinkelse.
- NFR-4: Nøkler bare i `.env` (ikke i git), `.env.example` uten ekte verdier; import bare http/https, størrelsesgrense, ingen skript, ingen ufiltrert HTML, lokale/interne adresser avvises; fra Story 7.1 grense for innloggingsforsøk, trygg omdirigering og sikkerhetshoder.
- NFR-5: Fra 360 px til desktop; lesbar på kjøkkenbenken; WCAG 2.1 AA-kontrast, tastatur, etiketter.
- NFR-6: Grensesnitt, meldinger og forslag på norsk bokmål.
- NFR-7: Ingen personopplysninger utover e-post og passord-hash; kilde vises alltid; ingen bilder fra kilden; egne bilder uten EXIF og bare for eier og de eieren deler med.
- NFR-8: Grenser for språkmodellen (20 s for forslag, 40 s for oversettelse, 10 kall i minuttet).
- NFR-9: Det eneste som lagres i nettleseren, er den sist sette handlelisten.

### Tilleggskrav fra arkitekturen

- Oppstart: Next.js 16.4 med TypeScript og App Router (create-next-app), ESLint og Prettier. Dette blir Epic 1, Story 1.
- Mappestruktur og avhengighetsretning etter spinen: `src/domain` (ren), `src/server/{ports,adapters,services,db}`, `src/app`, `src/components`, `src/lib` (AD-1).
- Drizzle ORM + better-sqlite3; ett skjema i `src/server/db/schema.ts`; migrasjoner i `drizzle/` committes; database i `data/recipemate.db`, ignorert i git; npm-skript for migrasjon (AD-6).
- Originaltekst og tolkede felt lagres; skalering beregnes ved visning (AD-2).
- Skriving via Server Actions med zod-validering; lesing i Server Components; ingen REST-ruter (AD-3).
- Import som rørledning med `RecipeSourceFetcher`-port, HTTP-adapter og fixture-adapter; duplikatsjekk på normalisert `sourceUrl` i import-service (AD-4).
- `SuggestionProvider`-port med mock (standard) og språkmodell-adapter; zod-validert svar; bare valgte forslag lagres (AD-5).
- `Result<T, AppError>` med faste `kind`-verdier; alle norske feilmeldinger i `src/lib/messages.ts` (AD-7).
- Sikker henting: http/https, avvis private adresser også etter omdirigering, 10 s, 2 MB (AD-8).
- Miljøvariabler kun i `src/server/config.ts`; `.env.example` (AD-9).
- Avkrysning i klienttilstand (AD-10).
- Testlag: Vitest for domene og import, Playwright ende-til-ende med midlertidig database og mock; ingen nettverkskall i tester (AD-11).
- README med installasjon, migrasjon, kjøring, testing og lenker til planleggingsdokumentene (NFR-1, sensorveiledning kriterium 6).
- Valg av språkmodell er utsatt til forslags-epicen; skal være billig og støtte JSON.

### UX-designkrav

- UX-DR1: Designtokens fra DESIGN.md som CSS-variabler i `src/styles/tokens.css`, lys og mørk palett som følger `prefers-color-scheme`; ingen hardkodede farger i komponenter.
- UX-DR2 (erstattet av `DESIGN.md` i Story 7.3: Young Serif og Inter): Typografi: Georgia for tittel (28 px) og overskrifter (20 px), systemfont 17 px brødtekst, halvfete tabulære tall for mengder, etiketter 12 px store bokstaver, meta 14 px.
- UX-DR3 (erstattet: seks menypunkter og forbokstav for kontoen, se `EXPERIENCE.md` og Story 7.7): Toppmeny (Importer, Samlingen, Mapper, Favoritter) med aktiv markering; under 768 px logo på egen linje og menyen fordelt over bredden; punkter minst 44 px høye.
- UX-DR4: Porsjonsvelger: «Antall porsjoner», runde −/+ (44 px), tall i Georgia 24 px, «oppr. N · endre», «Tilbakestill til N», feilmelding under feltet ved ugyldig verdi.
- UX-DR5: Ingredienslinje: mengde i egen kolonne, navn, «ca.»-merke i aksentfarge, utolkbare linjer i kursiv dempet tekst; ingrediensseksjoner som etiketter.
- UX-DR6: Avkrysning: ekte avkrysningsboks med etikett, trykk på hele linjen, gjennomstreking og dempet tekst når krysset av; også for steg.
- UX-DR7: Forslagskort: tint bakgrunn, forslag halvfet, begrunnelse i meta, «Ta i bruk»/«Hopp over», merket «Tatt i bruk» med «Fjern», «Eksempelforslag» i demomodus, plassholdere og «Lager forslag …» ved lasting, feilmelding ved feil.
- UX-DR8: Feilmelding-komponent med 4 px venstrekant i aksentfarge, tittel og forklaring, `role="alert"`, valgfri handling («Legg inn selv»).
- UX-DR9: Lagre-linje fast nederst på oppskriftssiden: «Lagre» før lagring; mappevalg og hjerte etter lagring.
- UX-DR10: Oppskriftskort i lister: tittel i Georgia 18 px, kilde og mappe i meta, hjerte som kan trykkes uten å åpne.
- UX-DR11: Tomme tilstander for samling, mappe og favoritter med forklaring og knapp videre.
- UX-DR12: Statusmelding («Lagret i Hverdag.») i 3 s, `aria-live`.
- UX-DR13: Dialoger: «Hvor mange er oppskriften laget for?», «Lagre i mappe» (velg, ny, ingen), «Slette oppskriften?», «Slette mappen?»; tastaturtilgjengelige med fokusfelle og Escape.
- UX-DR14: Import-tilstander: lenkefelt med fokus ved åpning, Enter starter, knapp «Henter oppskriften …» og deaktivert under henting, tre feilvarianter, lenken står igjen.
- UX-DR15: Oppskriftsoppsett: én kolonne under 768 px (tittel, kilde, porsjonsvelger, ingredienser, forslag, steg); fra 768 px ingredienser venstre og steg høyre, maks 1040 px bredde.
- UX-DR16: Tilgjengelighet: synlig fokus, logisk tabulatorrekkefølge, etiketter og `aria-describedby` på skjemafelt, endret porsjonsantall annonseres, tekst kan forstørres til 200 %.
- UX-DR17: Stemme: norsk bokmål, du-form, verb på knapper, korte bekreftelser, feilmeldinger som sier hva som skjedde og hva man kan gjøre (EXPERIENCE.md Voice and Tone).

### Dekning av krav

- FR-1: Epic 2 – importere fra lenke
- FR-2: Epic 2 – feilmelding når import feiler
- FR-3: Epic 2 – porsjonsantall som mangler eller er feil
- FR-4: Epic 1 – manuell innlegging
- FR-5: Epic 1 – fast format
- FR-6: Epic 1 – utolkbare ingredienslinjer
- FR-7: Epic 1 – velge antall porsjoner
- FR-8: Epic 1 – skaleringsregler
- FR-9: Epic 1 – tolking av mengder og enheter
- FR-10: Epic 4 – be om forslag
- FR-11: Epic 4 – ta i bruk forslag
- FR-12: Epic 4 – demomodus uten nøkkel
- FR-13: Epic 3 – lagre og slette
- FR-14: Epic 3 – mapper
- FR-15: Epic 3 – favoritter
- FR-16: Epic 3 – finne igjen
- FR-17: Epic 1 – avkrysning under matlaging
- FR-18: Epic 3 – redigere en oppskrift
- FR-19–FR-27: Epic 5 – versjon 2
- FR-28–FR-38, FR-43: Epic 6 – videre utvikling
- FR-44, FR-45: Epic 6 – statistikk og oversettelse
- FR-46: Epic 7 – egne bilder
- FR-42: Epic 7 – delt handleliste (Story 7.14)

## Epic-liste

### Epic 1: Les og skaler en oppskrift
Brukeren kan legge inn en oppskrift selv, se den i fast format, skalere den til et annet antall porsjoner og krysse av ingredienser og steg under matlaging. Epicen setter også opp prosjektet, designtokens, toppmeny, database og testoppsett.
**Krav:** FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-17

### Epic 2: Importer oppskrift fra lenke
Brukeren kan lime inn en lenke og få oppskriften inn i appen, med tydelige feilmeldinger og spørsmål om porsjonsantall når kilden mangler det.
**Krav:** FR-1, FR-2, FR-3

### Epic 3: Ta vare på og finn igjen
Brukeren kan lagre og slette oppskrifter, sortere dem i mapper, markere favoritter og finne dem igjen.
**Krav:** FR-13, FR-14, FR-15, FR-16, FR-18

### Epic 4: Forbedringsforslag
Brukeren kan få 1–3 konkrete forslag til oppskriften og ta dem i bruk, også uten nøkkel til språkmodell (eksempelforslag).
**Krav:** FR-10, FR-11, FR-12

### Epic 5: Versjon 2 (lagt til 2026-11-10)
Brukeren får mer ut av oppskriftene sine: halve porsjoner, søk, kokemodus, valg av mål, handleliste med «Har hjemme», forslag som passer retten og står i oppskriften, og en konto å lagre på.
**Krav:** FR-19, FR-20, FR-21, FR-22, FR-23, FR-24, FR-25, FR-26, FR-27

### Epic 6: Videre utvikling (lagt til 2026-11-10)
Flere funksjoner fra Majas ønskeliste: forslag i ingredienslisten, tid, notater, ukemeny, kjøkkenhjelp, organisering, import/eksport, mobil og deling, og glemt passord til slutt. Hver story legges inn her før den bygges.
**Krav:** FR-28 til FR-38, FR-43, FR-44 og FR-45 (FR-39, glemt passord, er kandidat og ikke bygget)

### Epic 7: Sikkerhet, design og tilgjengelighet
Sikkerhetsgjennomgang, issues på GitHub, en samlet designrunde der `DESIGN.md` ble oppdatert først (BMAD UX) og deretter sidene, egne bilder og automatisk test av tilgjengelighet. Publisering (hosting) ble ikke gjort; det er ikke et krav.
**Krav:** FR-42, FR-46, NFR-4, NFR-5

NFR og UX-DR dekkes i storiene som trenger dem. README oppdateres i siste story i hver epic.

**Rekkefølge (endret 2026-11-09, se `sprint-change-proposal-2026-11-09.md`):** epicene bygges i rekkefølgen 1 → 3 → 2 → 4, slik at brukeren kan finne igjen oppskrifter før importen kommer. Numrene beholdes for sporbarhet. Manuelt innlagte oppskrifter lagres rett i samlingen; importerte oppskrifter lagres som «ikke i samlingen» til brukeren trykker Lagre.

## Epic 1: Les og skaler en oppskrift

Brukeren kan legge inn en oppskrift selv, se den i fast format, skalere den til et annet antall porsjoner og krysse av ingredienser og steg under matlaging.

### Story 1.1: Start appen med toppmeny og visuell profil

Som Ida (student),
vil jeg åpne RecipeMate og se en ryddig app med meny til alle hoveddelene,
slik at jeg forstår hva appen kan gjøre og finner frem.

**Akseptansekriterier:**

**Gitt** at prosjektet er satt opp med create-next-app (Next.js 16.4, TypeScript, App Router) og mappestrukturen fra arkitekturen (AD-1)
**Når** jeg kjører `npm install` og `npm run dev` og åpner appen
**Så** vises Importer-siden med toppmenyen Importer, Samlingen, Mapper og Favoritter, og aktiv side er markert (UX-DR3)
**Og** sidene Samlingen, Mapper og Favoritter finnes med en tom-tilstand og forklarende tekst (UX-DR11)

**Gitt** en skjerm under 768 px
**Når** siden vises
**Så** ligger logoen på egen linje og menypunktene på linjen under, hvert minst 44 px høyt (UX-DR3)

**Gitt** at systemet står på mørk modus
**Når** appen vises
**Så** brukes den mørke paletten fra DESIGN.md, og alle farger kommer fra CSS-variablene i `src/styles/tokens.css` (UX-DR1, UX-DR2)

**Gitt** prosjektet
**Når** jeg kjører `npm test` og `npm run lint`
**Så** kjører Vitest og ESLint uten feil
**Og** `src/server/config.ts` er eneste sted som leser miljøvariabler, `.env.example` finnes, `src/lib/result.ts` definerer `Result<T, AppError>`, og README beskriver installasjon og kjøring (AD-7, AD-9, NFR-1)
**Og** all tekst brukeren ser er norsk bokmål, og `html lang="nb"` er satt (NFR-6)

### Story 1.2: Tolk mengder og ingredienslinjer

Som Ida,
vil jeg at appen forstår ingredienslinjer som «1 ½ dl fløte» og «750g potet»,
slik at mengdene kan regnes om riktig.

**Akseptansekriterier:**

**Gitt** domenefunksjonen `parseLine` i `src/domain/` (uten avhengigheter til server eller UI, AD-1)
**Når** den får linjer med heltall, desimal med komma og punktum, brøk (1/2), brøktegn (½), blandet tall (1 ½ og 1 1/2) og områder (2–3, 2-3)
**Så** returneres riktig mengde (`{ min, max? }`), enhet og ingrediensnavn (FR-9)

**Gitt** en linje med enhet rett etter tallet (750g, 2dl)
**Når** den tolkes
**Så** gjenkjennes enheten

**Gitt** de norske enhetene g, kg, ml, dl, l, ss, ts, krm, stk, fedd, pk, boks, never og de engelske g, kg, ml, l, tbsp, tsp, cup, oz, lb
**Når** de står i en linje
**Så** normaliseres de til faste nøkler fra én enhetstabell i domenet

**Gitt** linjer uten mengde («nutmeg», «salt og pepper», «en klype salt»)
**Når** de tolkes
**Så** markeres de som ikke tolkbare og beholder originalteksten (FR-6)

**Gitt** en linje med mengde men uten ingrediensnavn («2 ss»)
**Når** den tolkes
**Så** er den tolkbar med tomt navn

**Og** alle tilfellene over er dekket av enhetstester i Vitest (AD-11)

### Story 1.3: Skaler og formater mengder

Som Tor (familie på fem),
vil jeg at mengdene regnes om etter faste regler,
slik at jeg kan stole på tallene uten å regne selv.

**Akseptansekriterier:**

**Gitt** domenefunksjonene `scaleLine(line, factor)` og `formatQuantity` i `src/domain/`
**Når** de brukes på de 10 eksemplene i PRD FR-8 (opprinnelig 4 porsjoner)
**Så** blir resultatet nøyaktig som i tabellen, for eksempel «750 g potet» til 3 porsjoner gir «560 g potet» og «1 egg» til 3 gir «1 egg (ca.)» (FR-8)

**Gitt** et resultat innenfor 5 % av ½, ¼, ¾, ⅓ eller ⅔
**Når** det formateres
**Så** vises brøktegnet, eventuelt med heltall foran; ellers vises desimal med komma og maks én desimal

**Gitt** en udelelig ingrediens (egg, løk, fedd, stk)
**Når** den skaleres
**Så** rundes den til nærmeste hele tall, minst 1, og merkes «ca.» når avrundingen endret verdien

**Gitt** g eller ml over 100
**Når** de skaleres
**Så** avrundes de til to gjeldende sifre

**Gitt** en linje som ikke er tolkbar
**Når** den skaleres
**Så** returneres den uendret

**Og** skalering bruker alltid originalmengden, ikke en tidligere skalert verdi (AD-2), og alle 10 eksemplene er egne tester (NFR-2)

### Story 1.4: Legg inn en oppskrift manuelt

Som Ida,
vil jeg kunne skrive inn en oppskrift selv,
slik at jeg kan bruke appen også når en oppskrift ikke finnes på nett.

**Akseptansekriterier:**

**Gitt** siden «Legg inn selv» (nås fra Importer)
**Når** jeg fyller inn tittel, antall porsjoner, ingredienser (én per linje) og steg (én per linje) og trykker «Lagre oppskrift»
**Så** lagres oppskriften med originaltekst og tolkede felt for hver linje (AD-2), og jeg sendes til oppskriftssiden (FR-4)

**Gitt** at tittel mangler, antall porsjoner ikke er et heltall på 1 eller mer, eller ingen ingredienslinjer er fylt inn
**Når** jeg sender skjemaet
**Så** vises en forklarende melding under feltet med feil, koblet med `aria-describedby`, og ingenting lagres (UX-DR16, UX-DR17)

**Gitt** databasen
**Når** storyen er ferdig
**Så** finnes bare tabellene denne storyen trenger (oppskrift, ingredienslinje, steg) i `src/server/db/schema.ts`, med migrasjon i `drizzle/` og npm-skript for migrasjon (AD-6)
**Og** oppskriften er lagret som «ikke i samlingen» (Epic 3 legger den i samlingen)
**Og** skriving skjer via en Server Action med zod-validering (AD-3), og feil returneres som `Result` med melding fra `src/lib/messages.ts` (AD-7)

### Story 1.5: Se oppskriften i fast format og velg antall porsjoner

Som Ida,
vil jeg se oppskriften ryddig og velge hvor mange jeg lager mat til,
slik at alle mengder passer uten at jeg regner.

**Akseptansekriterier:**

**Gitt** en oppskrift
**Når** jeg åpner oppskriftssiden
**Så** vises tittel, kilde (eller «Lagt inn selv»), porsjonsvelger, ingredienser gruppert per ingrediensseksjon og nummererte steg, i den rekkefølgen (FR-5, UX-DR15)
**Og** utolkbare linjer vises i kursiv dempet tekst, mengder i egen kolonne og «ca.» i aksentfarge (FR-6, UX-DR5)

**Gitt** porsjonsvelgeren
**Når** jeg trykker + eller −, eller skriver et tall fra 1 til 50
**Så** oppdateres alle tolkbare mengder med en gang uten ny innlasting, og endret antall annonseres for skjermleser (FR-7, UX-DR4, UX-DR16)

**Gitt** at jeg skriver 0, 51 eller et tall som ikke er heltall
**Når** feltet mister fokus
**Så** vises en melding under feltet og forrige verdi beholdes

**Gitt** at valgt antall er ulikt opprinnelig
**Når** jeg trykker «Tilbakestill til N»
**Så** går antallet tilbake til opprinnelig

**Gitt** en skjerm på 768 px eller mer
**Når** siden vises
**Så** står ingredienser og porsjonsvelger til venstre og steg til høyre, maks 1040 px bredt (UX-DR15)

### Story 1.6: Kryss av under matlaging

Som Ida,
vil jeg krysse av ingredienser og steg mens jeg lager maten,
slik at jeg ikke mister oversikten på kjøkkenbenken.

**Akseptansekriterier:**

**Gitt** oppskriftssiden
**Når** jeg trykker hvor som helst på en ingredienslinje eller et steg
**Så** krysses den av med fylt boks, gjennomstreking og dempet tekst, og et nytt trykk fjerner avkrysningen (FR-17, UX-DR6)
**Og** avkrysning er en ekte avkrysningsboks med etikett, som kan brukes med tastatur (UX-DR16)

**Gitt** avkryssede linjer
**Når** jeg endrer antall porsjoner
**Så** beholdes avkrysningene, og mengdene oppdateres som vanlig

**Gitt** avkryssede linjer
**Når** jeg lukker og åpner oppskriften igjen
**Så** er ingen linjer krysset av (AD-10)

**Og** README er oppdatert med hva Epic 1 inneholder og hvordan testene kjøres

## Epic 2: Importer oppskrift fra lenke

Brukeren kan lime inn en lenke og få oppskriften inn i appen, med tydelige feilmeldinger og spørsmål om porsjonsantall når kilden mangler det.

### Story 2.1: Les oppskriftsdata fra lagrede oppskriftssider

Som Ida,
vil jeg at appen forstår oppskrifter fra ulike nettsider på samme måte,
slik at alle oppskrifter vises i det samme faste formatet.

**Akseptansekriterier:**

**Gitt** `scripts/fetch-fixtures.sh` med kildene i `test/fixtures/sources.md`, utvidet med minst én side fra matprat.no og én fra godt.no
**Når** skriptet kjøres
**Så** ligger HTML-filene i `test/fixtures/html/`, og `sources.md` noterer hvilke som har `Recipe` i JSON-LD (NFR-2)

**Gitt** HTML fra en lagret side med oppskriftsdata
**Når** `extractRecipeJsonLd` og `normalizeRecipe` kjøres
**Så** får vi tittel, kildenavn, opprinnelig porsjonsantall, ingredienslinjer og steg i riktig rekkefølge (FR-1)
**Og** oppskriftsdata finnes også når de ligger i `@graph`, i en liste eller med `@type` som liste

**Gitt** steg som `HowToStep`, `HowToSection` eller én tekstblokk
**Når** de normaliseres
**Så** blir de nummererte steg, og seksjonsnavn fra `HowToSection` beholdes

**Gitt** `recipeYield` som «4 porsjoner», «Serves 6», `4` eller `["4", "4 porsjoner"]`
**Når** den tolkes
**Så** blir opprinnelig porsjonsantall 4, 6, 4 og 4; mangler eller er den utolkbar, blir den tom (FR-3)

**Gitt** HTML uten oppskriftsdata (f.eks. en oversiktsside)
**Når** den leses
**Så** returneres `Result` med `kind: 'no_recipe'` (AD-7)

**Og** testene bruker bare lagrede filer, og bilder og HTML fra kilden tas ikke med (AD-4, AD-11, NFR-7)

### Story 2.2: Importer en oppskrift fra lenke

Som Ida,
vil jeg lime inn en lenke og få opp oppskriften,
slik at jeg slipper å skrive den inn selv.

**Akseptansekriterier:**

**Gitt** Importer-siden
**Når** den åpnes
**Så** har lenkefeltet fokus, og Enter eller «Hent oppskrift» starter import (UX-DR14)

**Gitt** en lenke til en side med oppskriftsdata
**Når** jeg starter import
**Så** viser knappen «Henter oppskriften …» og er deaktivert, og deretter vises oppskriften på oppskriftssiden med kilden som lenke (FR-1, FR-5)
**Og** oppskriften er lagret som «ikke i samlingen»

**Gitt** en lenke som allerede finnes i samlingen (også med annet fragment eller sporingsparametere)
**Når** jeg importerer den
**Så** vises «Du har allerede lagret denne oppskriften» med lenke til den, uten ny henting (FR-13, AD-4; flyttet fra Story 3.2 ved endringen 2026-11-09)

**Gitt** HTTP-adapteren
**Når** den henter en side
**Så** godtar den bare http og https, avviser adresser som peker til maskinen selv, private eller lenkelokale nett (også etter omdirigering), avbryter etter 10 sekunder og leser maks 2 MB (AD-8, NFR-3, NFR-4)

**Gitt** import-service med fixture-adapteren
**Når** integrasjonstestene kjøres
**Så** importeres minst tre av de lagrede sidene riktig uten nettverkskall (AD-4, AD-11)

### Story 2.3: Forstå hvorfor en import feilet

Som Tor,
vil jeg få vite hvorfor en oppskrift ikke kunne hentes og hva jeg kan gjøre,
slik at jeg ikke står fast.

**Akseptansekriterier:**

**Gitt** en lenke som ikke er http/https eller ikke er en gyldig adresse
**Når** jeg starter import
**Så** vises meldingen om ugyldig lenke uten at noe hentes (FR-2)

**Gitt** en side som ikke svarer, svarer med feilkode, bruker mer enn 10 sekunder eller er blokkert av sikkerhetsreglene
**Når** jeg starter import
**Så** vises meldingen om at siden ikke kunne hentes

**Gitt** en side uten oppskriftsdata, for eksempel en oversiktsside
**Når** jeg starter import
**Så** vises «Fant ingen oppskrift på siden» med forklaringen fra EXPERIENCE.md

**Og** alle feilmeldinger bruker feilmeldingskomponenten (venstrekant i aksentfarge, `role="alert"`) med knappen «Legg inn selv», lenken står igjen i feltet, og tekstene kommer fra `src/lib/messages.ts` (UX-DR8, UX-DR17, AD-7)
**Og** appen krasjer ikke i noen av tilfellene, og hver feiltype har en test

### Story 2.4: Oppgi porsjonsantall når kilden mangler det

Som Ida,
vil jeg bli spurt hvor mange oppskriften er laget for når siden ikke sier det,
slik at skaleringen blir riktig.

**Akseptansekriterier:**

**Gitt** en importert oppskrift uten tolkbart porsjonsantall
**Når** oppskriften skal vises
**Så** vises dialogen «Hvor mange er oppskriften laget for?» med porsjonsvelger før skalering er mulig (FR-3, UX-DR13)
**Og** dialogen kan brukes med tastatur, holder fokus inne og lagrer valget

**Gitt** en oppskrift med porsjonsantall
**Når** jeg trykker «oppr. N · endre» og velger et nytt tall
**Så** lagres det nye opprinnelige antallet, og alle mengder regnes om fra det (FR-3)

**Og** README er oppdatert med import, testsidene og hvordan `fetch-fixtures.sh` brukes

## Epic 3: Ta vare på og finn igjen

Brukeren kan lagre og slette oppskrifter, sortere dem i mapper, markere favoritter og finne dem igjen.

### Story 3.1: Se samlingen

Som Ida,
vil jeg se alle oppskriftene jeg har lagt inn,
slik at jeg finner dem igjen uten bokmerker.

**Akseptansekriterier:**

**Gitt** skjemaet «Legg inn selv»
**Når** jeg trykker «Lagre oppskrift»
**Så** lagres oppskriften rett i samlingen (FR-13)
**Og** oppskrifter som allerede er lagt inn manuelt (uten kilde-lenke) flyttes inn i samlingen ved migrering

**Gitt** lagrede oppskrifter
**Når** jeg åpner Samlingen
**Så** vises de som oppskriftskort med tittel og kilde, sist lagret eller åpnet først, og hele kortet åpner oppskriften (FR-16, UX-DR10)

**Gitt** en tom samling
**Når** jeg åpner Samlingen
**Så** vises «Du har ingen lagrede oppskrifter ennå.» og knappene «Legg inn selv» og «Importer din første oppskrift» (UX-DR11)

### Story 3.2: Lagre og slette en oppskrift

Som Ida,
vil jeg lagre oppskrifter jeg liker og slette dem jeg ikke trenger,
slik at samlingen min bare inneholder det jeg vil ha.

**Akseptansekriterier:**

**Gitt** en oppskrift som ikke er i samlingen (gjelder importerte oppskrifter fra Epic 2)
**Når** jeg trykker «Lagre» i lagre-linjen nederst
**Så** legges den i samlingen, og «Lagret.» vises i 3 sekunder og leses opp av skjermleser (FR-13, UX-DR9, UX-DR12)

**Gitt** en lagret oppskrift
**Når** jeg endrer antall porsjoner og senere åpner den igjen, også etter at appen er startet på nytt
**Så** vises sist valgte antall (FR-13)

**Gitt** en lagret oppskrift
**Når** jeg velger «Slett» og bekrefter i dialogen «Slette oppskriften?»
**Så** fjernes den fra samlingen; avbryter jeg, skjer ingenting (UX-DR13)

**Og** oppskrifter som aldri ble lagret i samlingen ryddes bort etter et døgn (deferred-work fra Story 1.4)

### Story 3.3: Sorter oppskrifter i mapper

Som Tor,
vil jeg legge oppskrifter i mapper som «Hverdag» og «Helg»,
slik at jeg finner riktig oppskrift raskere.

**Akseptansekriterier:**

**Gitt** Mapper-siden
**Når** jeg oppretter, gir nytt navn til eller sletter en mappe
**Så** vises mappene med antall oppskrifter; navn må være 1–40 tegn og unikt uten hensyn til store og små bokstaver, ellers vises en melding under feltet (FR-14)

**Gitt** en lagret oppskrift
**Når** jeg velger mappe i lagre-linjen («Lagre i mappe»: velg mappe, ny mappe eller ingen)
**Så** ligger oppskriften i den valgte mappen og ikke lenger i en eventuell tidligere mappe (FR-14, UX-DR9, UX-DR13)

**Gitt** oppskrifter i mapper
**Når** jeg åpner Samlingen
**Så** viser oppskriftskortene mappenavnet (UX-DR10)

**Gitt** en mappe med oppskrifter
**Når** jeg sletter mappen og bekrefter i «Slette mappen?»
**Så** blir oppskriftene liggende i samlingen uten mappe

**Gitt** en mappe
**Når** jeg åpner den
**Så** vises oppskriftene i mappen, eller en tom-tilstand med forklaring (FR-16, UX-DR11)

### Story 3.4: Marker favoritter

Som Ida,
vil jeg markere favorittoppskriftene mine,
slik at jeg finner dem med ett trykk.

**Akseptansekriterier:**

**Gitt** en lagret oppskrift
**Når** jeg trykker hjertet på oppskriftssiden eller på kortet i en liste
**Så** markeres eller avmarkeres den som favoritt uten at oppskriften åpnes, og markeringen vises begge steder (FR-15, UX-DR10)

**Gitt** favoritter
**Når** jeg åpner Favoritter
**Så** vises de sist brukt først; uten favoritter vises en tom-tilstand med forklaring (FR-15, FR-16, UX-DR11)

### Story 3.5: Rediger en oppskrift

Som Ida,
vil jeg rette en oppskrift jeg har lagt inn,
slik at jeg slipper å legge den inn på nytt når noe ble feil.

**Akseptansekriterier:**

**Gitt** en lagret oppskrift
**Når** jeg trykker «Rediger» på oppskriftssiden
**Så** åpnes samme skjema som «Legg inn selv», forhåndsutfylt med tittel, porsjonsantall, ingredienser og steg (FR-18)

**Gitt** skjemaet med endringer
**Når** jeg trykker «Lagre endringer»
**Så** lagres endringene med samme validering og tolking som FR-4, og jeg sendes tilbake til oppskriften (FR-18, AD-2, AD-3)
**Og** kilde, mappe, favoritt og valgte forslag beholdes

**Gitt** skjemaet
**Når** jeg trykker «Avbryt» eller får en valideringsfeil
**Så** endres ingenting i den lagrede oppskriften, og skrevne verdier beholdes ved feil

**Og** README er oppdatert med samling, lagring, mapper, favoritter og redigering

## Epic 4: Forbedringsforslag

Brukeren kan få 1–3 konkrete forslag til oppskriften og ta dem i bruk, også uten nøkkel til språkmodell.

### Story 4.1: Få forslag i demomodus

Som Tor,
vil jeg få forslag som kan gjøre retten bedre,
slik at jeg kan prøve noe nytt uten å lete etter tips selv.

**Akseptansekriterier:**

**Gitt** at `LLM_API_KEY` ikke er satt
**Når** jeg trykker «Få forslag» på en oppskrift
**Så** vises 1–3 eksempelforslag fra `test/fixtures/suggestions/` merket «Eksempelforslag», hver med forslag og begrunnelse (FR-10, FR-12, UX-DR7)

**Gitt** `SuggestionProvider`-porten
**Når** implementasjonen velges i `src/server/config.ts`
**Så** brukes mock når nøkkel mangler, og alle svar valideres med zod-skjemaet `Suggestion` før de vises; ugyldige svar avvises (AD-5)

**Gitt** at henting av forslag pågår eller feiler
**Når** forslagsdelen vises
**Så** vises plassholdere med «Lager forslag …», eller meldingen «Fikk ikke laget forslag akkurat nå. Prøv igjen senere.» mens resten av siden virker (FR-10, UX-DR7)

### Story 4.2: Ta i bruk forslag

Som Tor,
vil jeg velge hvilke forslag jeg vil bruke og finne dem igjen neste gang,
slik at oppskriften blir min egen versjon.

**Akseptansekriterier:**

**Gitt** forslag på en oppskrift
**Når** jeg trykker «Ta i bruk»
**Så** vises forslaget merket «Tatt i bruk» under «Dine valgte forslag», og det lagres med oppskriften (FR-11, UX-DR7)
**Og** ingredienslinjer og steg endres ikke

**Gitt** et forslag
**Når** jeg trykker «Hopp over»
**Så** skjules det og lagres ikke (AD-5)

**Gitt** et valgt forslag
**Når** jeg trykker «Fjern»
**Så** slettes det fra oppskriften

**Gitt** en lagret oppskrift med valgte forslag
**Når** jeg åpner den igjen
**Så** vises de valgte forslagene

### Story 4.3: Forslag fra språkmodell

Som Tor,
vil jeg få forslag laget for akkurat denne oppskriften,
slik at tipsene passer retten.

**Akseptansekriterier:**

**Gitt** at en billig språkmodell med JSON-svar er valgt og beslutningen er logget i arkitekturens memlog
**Når** `LLM_API_KEY` (og eventuelt `LLM_MODEL`) er satt i `.env`
**Så** brukes språkmodell-adapteren, som sender tittel, ingredienslinjer og steg og ber om 1–3 forslag på norsk i JSON (FR-10, AD-5, AD-9)

**Gitt** et svar fra språkmodellen
**Når** det mottas
**Så** valideres det med samme zod-skjema; feil format, tidsavbrudd eller feil fra API-et gir `kind: 'suggestion_failed'` og meldingen fra `messages.ts` (FR-10, AD-7)

**Gitt** testene
**Når** de kjøres
**Så** bruker de lagrede eksempelsvar, ingen ekte nøkkel og ingen nettverkskall (AD-11)
**Og** `.env.example` beskriver variablene uten ekte verdier, og README forklarer hvordan nøkkel settes (NFR-4)

### Story 4.4: Test hele kjerneflyten og ferdigstill README

Som sensor,
vil jeg kunne installere, kjøre og teste appen ved å følge README,
slik at jeg kan vurdere at den gjør det PRD-en lover.

**Akseptansekriterier:**

**Gitt** Playwright med midlertidig database, fixture-adapter for import og mock-forslag
**Når** `npm run test:e2e` kjøres
**Så** går testene gjennom UJ-1 (importer, skaler fra 4 til 5, lagre i mappe og marker favoritt), UJ-2 (forslag tatt i bruk, feilmelding for oversiktsside) og UJ-3 (finn igjen via Favoritter) uten nettverkskall (NFR-2, AD-11, SM-6)

**Gitt** en ren maskin med Node.js 22 eller nyere
**Når** README følges
**Så** kan appen installeres, migreres, startes og testes med kommandoer som kan kopieres, uten nøkkel (NFR-1)
**Og** README beskriver hva appen gjør og for hvem, med skjermbilde, forutsetninger, konfigurasjon, testdata, mappestruktur og lenker til PRD, UX, arkitektur, epics og `issues/`

**Gitt** appen på 360 px og på desktop, i lys og mørk modus
**Når** kjerneflyten gjennomgås med tastatur
**Så** er alt nåbart med synlig fokus, og kontrasten følger DESIGN.md (NFR-5, UX-DR16)

## Epic 5: Versjon 2

Lagt til 2026-11-10 etter at Epic 1–4 var levert (`sprint-change-proposal-2026-11-10.md`). Storiene ble bygget én og én i denne rekkefølgen. Hver story har en spec med full oppførsel, testmatrise og gjennomgang i `_bmad-output/implementation-artifacts/spec-5-N-*.md`; akseptansekriteriene under er sammendraget.

### Story 5.1: Halve porsjoner

Som Ida,
vil jeg kunne velge 4,5 eller 6,5 porsjoner,
slik at mengdene passer når noen spiser lite.

**Akseptansekriterier:**

**Gitt** en oppskrift med opprinnelig antall
**Når** jeg trykker «+ ½» eller skriver «4,5»
**Så** skaleres mengdene til 4,5 porsjoner, og valget huskes for en lagret oppskrift (FR-19)
**Og** antallet oppskriften er skrevet for er fortsatt et helt tall

### Story 5.2: Søk og filtrering i Oppskrifter

Som Ida,
vil jeg søke etter tittel eller ingrediens og filtrere på mappe og favoritter,
slik at jeg finner en oppskrift raskt når samlingen er stor.

**Akseptansekriterier:**

**Gitt** lagrede oppskrifter
**Når** jeg skriver i «Søk i oppskrifter», krysser av «Bare favoritter» eller velger en mappe
**Så** vises bare oppskriftene der alle ordene finnes i tittel, kilde, mappe eller ingredienser, og treffantallet leses opp (FR-20)
**Og** ingen treff gir «Ingen oppskrifter passer.» med «Nullstill søk»

### Story 5.3: Glidebryter for antall porsjoner

Som Ida,
vil jeg dra en glidebryter fra 0,5 til 50,
slik at jeg kan endre antallet raskt på mobil.

**Akseptansekriterier:**

**Gitt** porsjonsvelgeren
**Når** jeg drar glidebryteren eller bruker piltastene
**Så** endres antallet i halve steg fra 0,5 til 50, og mengdene oppdateres som med −/+ (FR-19, UX-DR16)

### Story 5.4: Kokemodus

Som Ida,
vil jeg se ett steg om gangen i stor tekst,
slik at jeg kan følge oppskriften fra kjøkkenbenken.

**Akseptansekriterier:**

**Gitt** en oppskrift med steg
**Når** jeg trykker «Kokemodus»
**Så** vises ett steg om gangen med «Steg N av M», «Forrige» og «Neste», ingrediensene i valgt antall, og skjermen holdes våken der det støttes (FR-21)
**Og** «Avslutt» eller Escape lukker, og fokus går tilbake til knappen

### Story 5.5: Metriske mål

Som Tor,
vil jeg se kopper og unser som dl og gram,
slik at jeg kan bruke engelske oppskrifter.

**Akseptansekriterier:**

**Gitt** en oppskrift med amerikanske mål
**Når** jeg velger metriske mål
**Så** vises kopper som dl og unser og pund som gram (merket «ca.»), og originalen endres ikke (FR-22, AD-2)

### Story 5.6: Ingredienser per steg i kokemodus

Som Ida,
vil jeg se mengden av ingrediensene som brukes i steget,
slik at jeg slipper å bla tilbake til listen.

**Akseptansekriterier:**

**Gitt** kokemodus
**Når** steget nevner en ingrediens («Visp mel og egg»)
**Så** står «I dette steget» med mengdene for de ingrediensene, i valgt antall og mål (FR-21)

### Story 5.7: Handleliste

Som Ida,
vil jeg lage én handleliste fra flere oppskrifter,
slik at jeg handler alt på én tur.

**Akseptansekriterier:**

**Gitt** lagrede oppskrifter
**Når** jeg velger oppskrifter og antall porsjoner for hver under «Handleliste»
**Så** får jeg én sortert liste der samme vare med samme enhet er lagt sammen, med «Til <oppskrifter>», avkrysning og «Kopier listen» (FR-23)
**Og** «Handleliste» er et eget punkt i toppmenyen

### Story 5.8: Har hjemme

Som Ida,
vil jeg merke det jeg alltid har hjemme,
slik at det ikke står på handlelisten.

**Akseptansekriterier:**

**Gitt** handlelisten
**Når** jeg trykker «Har hjemme» på en vare eller skriver inn en vare
**Så** skjules alle varer med det navnet fra listen og kopien, det huskes, og «Legg tilbake» viser dem igjen (FR-24)

### Story 5.9: Velg mål – dl eller gram

Som Ida,
vil jeg velge om ingrediensene vises i dl eller gram,
slik at jeg kan bruke vekt eller målebeger etter hva jeg har.

**Akseptansekriterier:**

**Gitt** en oppskrift eller handleliste
**Når** jeg velger «Volum (dl)» eller «Vekt (gram)» under «Vis mengder i»
**Så** regnes vanlige varer (mel, sukker, smør, melk m.fl.) mellom dl og gram og merkes «ca.»; ukjente varer og stykk endres ikke (FR-22)

### Story 5.10: Forslag som passer oppskriften

Som Tor,
vil jeg få forslag som passer retten også uten nøkkel,
slik at forslagene er til nytte.

**Akseptansekriterier:**

**Gitt** ingen språkmodellnøkkel
**Når** jeg trykker «Få forslag»
**Så** får jeg 1–3 forslag laget ut fra ingrediensene og stegene (for eksempel hvile røren for pannekaker), merket «Enkle forslag», uten råd oppskriften allerede følger (FR-25, AD-5)
**Og** passer ingen regel, vises de generelle eksemplene

### Story 5.11: Forslag i oppskriften

Som Tor,
vil jeg at et forslag jeg tar i bruk står i oppskriften,
slik at jeg ser det når jeg lager maten.

**Akseptansekriterier:**

**Gitt** et forslag
**Når** jeg trykker «Ta i bruk»
**Så** vises et ingrediensforslag som merket linje i ingredienslisten (skalert), og et forslag om hele retten under stegene (FR-26)
**Og** de lagrede linjene og stegene endres ikke, og «Fjern» tar forslaget bort (AD-2)

### Story 5.12: Forslag flettet inn i stegteksten

Som Tor,
vil jeg at forslaget står i teksten i steget det hører til,
slik at oppskriften leses som én helhet.

**Akseptansekriterier:**

**Gitt** et stegforslag som er tatt i bruk
**Når** jeg leser stegene eller bruker kokemodus
**Så** står forslaget uthevet inne i riktig steg («La røren hvile …» foran «Stek …») og leses opp som «Forslag:» (FR-26, UX-DR16)
**Og** et ingrediensforslag nevnes også i steget der ingrediensene blandes

### Story 5.13: Innlogging og egne oppskrifter

Som Ida,
vil jeg logge inn med e-post og passord,
slik at oppskriftene mine lagres på kontoen min.

**Akseptansekriterier:**

**Gitt** at jeg ikke er logget inn
**Når** jeg henter en oppskrift
**Så** kan jeg se og skalere den, og «Lagre» blir «Logg inn for å lagre», som sender meg tilbake etter innlogging (FR-27)

**Gitt** en konto
**Når** jeg logger inn
**Så** ser jeg bare mine egne oppskrifter, mapper, favoritter, handleliste og «Har hjemme», og andre får «Fant ikke oppskriften» for mine (FR-27, AD-12)
**Og** den første kontoen overtar det som fantes fra før, passord lagres bare som hash, og feil e-post og feil passord gir samme melding (NFR-7)

**Og** README er oppdatert med versjon 2

## Epic 6: Videre utvikling

Lagt til 2026-11-10 (PRD §4.7). Rekkefølgen under er planen (egen nettadresse tas til slutt, etter sikkerhetstiltakene); hver story får spec (`spec-6-N-*.md`) før den bygges, og akseptansekriteriene utdypes der.

| Story | Innhold | Krav |
|---|---|---|
| 6.1 | Forslag som innfører en ingrediens, gir også en linje i ingredienslisten (også stegforslag) | FR-28 |
| 6.2 | Tid for oppskriften: fra kilden (`totalTime`, `prepTime` + `cookTime`) eller skrevet inn selv; vist ved hjertet | FR-29 |
| 6.3 | Notater på oppskriften og «Sist laget» | FR-30 |
| 6.4 | Ukemeny: oppskrifter på dager, handleliste for uka | FR-31 |
| 6.5 | Tidtaker i kokemodus fra tider i steget | FR-32 |
| 6.6 | Utskriftsvennlig oppskrift | FR-33 |
| 6.7 | Merkelapper, også i søket | FR-34 |
| 6.8 | Egen vurdering (stjerner) | FR-34 |
| 6.9 | Sortering: sist lagret, sist laget, mest laget, alfabetisk | FR-34 |
| 6.10 | Kopier en oppskrift som egen variant | FR-34 |
| 6.11 | Angre sletting | FR-34 |
| 6.12 | «Hva kan jeg lage?» ut fra «Har hjemme» | FR-35 |
| 6.13 | Tilfeldig middagsforslag fra samlingen | FR-35 |
| 6.14 | Lim inn tekst og få oppskriften tolket | FR-36 |
| 6.15 | Eksport og import av samlingen som fil | FR-36 |
| 6.16 | Installerbar app (PWA) | FR-37 |
| 6.17 | Handlelisten uten nett | FR-37 |
| 6.18 | Stemmestyring i kokemodus | FR-32 |
| 6.19 | Delt handleliste eller samling i husstanden | FR-38 |
| 6.20 | Offentlig lenke til en oppskrift (bare lesing) | FR-38 |
| 6.21 | Glemt passord | FR-39 |
| 6.22 | Sikkerhet før publisering: grense på innloggingsforsøk, importer uten innlogging kan ikke endres av andre | FR-27, NFR-4 |
| 6.23 | Egen nettadresse: midlertidig lenke (tunnel) og fast hosting med lagringsdisk | NFR-1 |

### Story 6.1: Forslag i ingredienslisten

Som Tor,
vil jeg at et forslag som legger til en ingrediens også står i ingredienslisten,
slik at jeg har den med når jeg handler og lager maten.

**Akseptansekriterier:**

**Gitt** et forslag som innfører en ingrediens, også et stegforslag («Tilsett frisk basilikum eller oregano helt til slutt», «Pensle med egg … og strø over frø»)
**Når** jeg tar det i bruk
**Så** står ingrediensen som en linje merket «Forslag» i ingredienslisten, i tillegg til i stegteksten (FR-28)
**Og** «Fjern» tar bort både linjen og teksten, og originalen endres ikke (AD-2)

### Story 6.2: Tid for oppskriften

Som Ida,
vil jeg se hvor lang tid oppskriften tar,
slik at jeg kan velge noe som passer tiden jeg har.

**Akseptansekriterier:**

**Gitt** en oppskrift fra en side med tid (`totalTime`, eller `prepTime` og `cookTime`)
**Når** den importeres
**Så** lagres tiden, og den vises ved favoritthjertet som for eksempel «45 min» eller «1 t 15 min» (FR-29)

**Gitt** «Legg inn selv» eller «Rediger»
**Når** jeg fyller inn tid i minutter (valgfritt)
**Så** lagres og vises den på samme måte; tomt felt betyr ingen tid

### Story 6.3: Notater og sist laget

Som Ida,
vil jeg skrive egne notater på en oppskrift og se når jeg sist laget den,
slik at jeg husker justeringene mine og hva vi har spist nylig.

**Akseptansekriterier:**

**Gitt** en lagret oppskrift
**Når** jeg skriver i «Dine notater» og trykker «Lagre notat»
**Så** lagres notatene (maks 2000 tegn) og står der neste gang (FR-30)

**Gitt** en lagret oppskrift
**Når** jeg trykker «Laget i dag»
**Så** står «Sist laget <dato> · laget N ganger», og antallet kan brukes til sortering senere (6.9)

### Story 6.4: Ukemeny

Som Ida,
vil jeg legge lagrede oppskrifter på dagene i uka og lage én handleliste for hele uka,
slik at jeg planlegger middagene og handler alt på én gang.

**Akseptansekriterier:**

**Gitt** at jeg er logget inn og har lagrede oppskrifter
**Når** jeg åpner «Ukemeny» i toppmenyen, søker etter en oppskrift og velger den og antall porsjoner på en dag
**Så** står oppskriften på dagen, også etter ny innlasting, og kan fjernes igjen

**Gitt** en uke med oppskrifter
**Når** jeg trykker «Lag handleliste for uka»
**Så** åpnes handlelisten med ukas oppskrifter valgt, og antall porsjoner for samme oppskrift flere dager er lagt sammen

**Gitt** ukemenyen
**Når** jeg trykker «Forrige uke» eller «Neste uke»
**Så** vises den uka (mandag–søndag, norsk tid), og uten innlogging bes jeg logge inn og kommer tilbake til samme uke

### Story 6.5: Tidtaker i kokemodus

Som Ida,
vil jeg starte en tidtaker fra en tid som står i steget,
slik at jeg ikke må huske tiden eller bytte til en annen app mens jeg lager maten.

**Akseptansekriterier:**

**Gitt** at et steg i kokemodus nevner en tid, for eksempel «10–15 minutter», «1 time og 30 minutter» eller «30 sekunder»
**Når** jeg trykker «Start tidtaker: …»
**Så** teller en nedtelling ned fra tiden (den korteste ved et spenn), og den står synlig på alle steg

**Gitt** at flere tider er nevnt, eller jeg starter tidtakere fra flere steg
**Når** jeg starter dem
**Så** kan flere gå samtidig, og jeg kan avbryte hver for seg

**Gitt** at tiden er ute
**Når** nedtellingen når null
**Så** vises «Tiden er ute for steg N» som jeg kan lukke, og telefonen piper og vibrerer (der det støttes), og tidtakeren virker uten lyd og vibrasjon

### Story 6.6: Utskriftsvennlig oppskrift

Som Ida,
vil jeg skrive ut en oppskrift som en ren side,
slik at jeg kan ha den på papir på kjøkkenet.

**Akseptansekriterier:**

**Gitt** at jeg ser en oppskrift
**Når** jeg trykker «Skriv ut»
**Så** åpnes utskriftsdialogen i nettleseren

**Gitt** utskriftsvisningen
**Når** siden skrives ut
**Så** står tittel, kilde, antall porsjoner, ingredienser og steg i én kolonne med svart tekst på hvit bakgrunn, uten meny, knapper, forslag, notater og lagre-linje, og kilden skrives ut med adressen

### Story 6.6b: «Passer til» ved notatene

Som Ida,
vil jeg skrive inn hvem en oppskrift passer til etter min egen erfaring, for eksempel «2 sultne»,
slik at jeg husker hvor stor oppskriften egentlig er.

**Akseptansekriterier:**

**Gitt** en lagret oppskrift
**Når** jeg skriver i feltet «Passer til» i notatkortet og trykker «Lagre notat»
**Så** står teksten der også etter ny innlasting, og mengdene i oppskriften er uendret

**Gitt** at jeg tømmer feltet og lagrer
**Når** jeg åpner oppskriften igjen
**Så** er «Passer til» tomt, og en tekst på over 60 tegn gir en melding i stedet for å lagres

### Story 6.4b: Tøm «Har hjemme» og «Dine uker» i ukemenyen

Som Ida,
vil jeg tømme «Har hjemme» etter en handletur og finne igjen ukemenyer jeg har planlagt,
slik at handlelisten stemmer for neste handling og jeg kan hente frem gamle uker.

**Akseptansekriterier:**

**Gitt** at jeg har lagt inn noe i «Har hjemme»
**Når** jeg trykker «Tøm listen» og bekrefter
**Så** er «Har hjemme» tom, og varene står på handlelisten igjen; velger jeg «Avbryt», står alt som før

**Gitt** at jeg har planlagt retter i flere uker
**Når** jeg åpner Ukemeny
**Så** finner jeg alle uker med planlagte retter under «Alle uker» (se Story 6.4c)

### Story 6.4c: Alle uker med meny og handleliste

Som Ida,
vil jeg velge en uke (for eksempel uke 38 eller uke 39) fra én side og finne menyen og handlelisten for den uka,
slik at jeg kan gå tilbake til tidligere uker og se hva jeg handlet.

**Akseptansekriterier:**

**Gitt** at jeg har planlagt retter i flere uker
**Når** jeg trykker «Alle uker» på Ukemeny
**Så** ser jeg hver uke (Uke 38, Uke 39 …), nyeste først, med rettene, og kan åpne uka (se Story 6.4d)

**Gitt** handlelisten for en uke
**Når** jeg krysser av varer og åpner den igjen senere, også på en annen enhet
**Så** står avkrysningene der, og de gjelder bare den uka

### Story 6.4d: Lagre uka, stor «Se alle uker» og egen side for hver uke

Som Ida,
vil jeg trykke «Lagre uka» når menyen er ferdig, og åpne en uke fra «Alle uker» på en side som kort viser menyen og går videre til handlelisten,
slik at jeg bestemmer selv når uka lagres og raskt finner tidligere uker og handlelister.

**Akseptansekriterier:**

**Gitt** at jeg legger til eller fjerner retter i ukemenyen
**Når** jeg ikke har trykket «Lagre uka»
**Så** står det «Ikke lagret ennå», nettleseren advarer før jeg forlater siden, og handlelisten for uka venter til jeg har lagret

**Gitt** at jeg trykker «Lagre uka»
**Så** erstattes hele uka med det jeg har valgt, og det står «Uka er lagret.»

**Gitt** Ukemeny
**Så** er det en stor «Se alle uker»-knapp øverst, uten å måtte bla

**Gitt** at jeg åpner en uke fra «Alle uker»
**Så** ser jeg dagene med rettene og porsjoner, en stor «Se handlelisten for uka»-knapp og «Endre uka»

### Story 6.4e: Forside

Som Ida,
vil jeg komme til en egen forside når jeg åpner RecipeMate, med snarveier til delene av appen,
slik at jeg ikke starter midt i importskjemaet.

**Akseptansekriterier:**

**Gitt** at jeg åpner `/`
**Så** ser jeg en kort velkomst og kort som leder til Hent en oppskrift, Oppskrifter, Ukemeny, Handleliste, Mapper og Favoritter

**Gitt** at jeg ikke er logget inn
**Så** står det øverst at jeg må lage konto eller logge inn, med knapper til begge

**Gitt** at jeg trykker «Hent en oppskrift» eller «Importer» i menyen
**Så** kommer jeg til importskjemaet på `/importer`

### Story 6.4f: Søk og nullstilling i handlelisten

Som Ida,
vil jeg søke etter en oppskrift i handlelisten, og at det jeg har valgt og krysset av uten å lagre er borte når jeg kommer tilbake,
slik at jeg finner oppskriften raskt og alltid starter med en tom liste.

**Akseptansekriterier:**

**Gitt** Handleliste med mange oppskrifter
**Når** jeg skriver i «Søk etter oppskrift»
**Så** vises bare oppskrifter som passer (uavhengig av store bokstaver og aksenter), med antall treff, og de jeg allerede har valgt står igjen

**Gitt** at jeg har valgt oppskrifter, endret porsjoner eller krysset av varer uten å lagre
**Når** jeg går til en annen side og kommer tilbake
**Så** er valgene, porsjonene, avkrysningene og søket nullstilt; lagrede avkrysninger for en uke og «Har hjemme» beholdes

### Story 6.4g: Lagre handlelisten og knytte den til ukemenyen

Som Ida,
vil jeg lagre en handleliste og komme rett til handlelisten for gjeldende ukemeny,
slik at ukemeny og handleliste henger sammen og jeg finner lister jeg har laget tidligere.

**Akseptansekriterier:**

**Gitt** at jeg åpner Handleliste
**Så** er den for denne uka og bygget av ukemenyen, med «Forrige uke» og «Neste uke» og en lenke til ukemenyen for uka

**Gitt** at jeg har valgt oppskrifter og porsjoner
**Når** jeg skriver et navn og trykker «Lagre handlelisten»
**Så** lagres valgene under navnet, samme navn erstatter listen som finnes, og den står under «Lagrede handlelister»

**Gitt** en lagret handleliste
**Når** jeg åpner den
**Så** er oppskriftene og porsjonene valgt igjen, og jeg kan slette den etter en bekreftelse

### Story 6.7: Merkelapper, også i søket

Som Ida,
vil jeg sette egne merkelapper på oppskriftene mine («Hverdag», «Vegetar»),
slik at jeg finner dem igjen i søket og kan filtrere på dem.

**Akseptansekriterier:**

**Gitt** at jeg ser en lagret oppskrift
**Når** jeg skriver en merkelapp og trykker «Legg til» (eller Enter)
**Så** står den som en merkelapp i oppskriften, og en lik merkelapp (uavhengig av store og små bokstaver) legges ikke til to ganger

**Gitt** en merkelapp
**Når** jeg trykker «×» ved den
**Så** fjernes den

**Gitt** at en oppskrift har merkelapper
**Så** vises de på kortet i Oppskrifter, søket i Oppskrifter finner dem, og «Merkelapp» velger bare oppskrifter med den

**Gitt** at jeg skriver en tom eller for lang merkelapp (over 30 tegn), eller en oppskrift allerede har 10
**Så** får jeg en melding og ingenting lagres

### Story 6.8: Egen vurdering med stjerner

Som Ida,
vil jeg gi oppskriftene mine en vurdering fra 1 til 5 stjerner,
slik at jeg ser hvilke som er best når jeg blar i Oppskrifter.

**Akseptansekriterier:**

**Gitt** at jeg ser en lagret oppskrift
**Når** jeg trykker på en stjerne
**Så** lagres vurderingen med en gang, og den står igjen etter ny innlasting

**Gitt** at oppskriften har en vurdering
**Når** jeg trykker «Fjern vurdering»
**Så** er den ikke lenger vurdert

**Gitt** at en oppskrift er vurdert
**Så** viser kortet i Oppskrifter stjernene, med teksten «Vurdering: N av 5» for skjermleser

### Story 6.9: Sortering av oppskriftene

Som Ida,
vil jeg sortere Oppskrifter etter sist lagret, sist laget, mest laget, høyest vurdering eller alfabetisk,
slik at jeg finner det jeg leter etter og ser hva jeg bruker mest.

**Akseptansekriterier:**

**Gitt** at jeg åpner Oppskrifter
**Så** står oppskriftene sist lagret først, og «Sorter etter» har valgene Sist lagret, Sist laget, Mest laget, Høyest vurdering og Alfabetisk

**Gitt** at jeg velger en sortering
**Så** endres rekkefølgen med en gang, også for treffene av et søk eller filter, og den beholdes når jeg nullstiller søket

**Gitt** at flere oppskrifter er like i sorteringen (for eksempel aldri laget)
**Så** står de i rekkefølgen sist lagret

### Story 6.10: Lag egen variant av en oppskrift

Som Ida,
vil jeg kopiere en oppskrift til min egen variant,
slik at jeg kan endre den (mindre sukker, annen ingrediens) uten å miste originalen.

**Akseptansekriterier:**

**Gitt** at jeg ser en lagret oppskrift
**Når** jeg trykker «Lag egen variant»
**Så** lages en ny lagret oppskrift med tittelen «Kopi av …», og jeg kommer rett til redigeringssiden for kopien

**Gitt** at kopien er laget
**Så** har den samme ingredienser, steg, antall, tid, mappe, notater, «passer til» og merkelapper som originalen, og originalen er uendret

**Gitt** at originalen har vurdering, er favoritt eller er laget flere ganger
**Så** starter kopien uten vurdering, ikke som favoritt og med null ganger laget

### Story 6.11: Angre sletting, «Nylig slettet» i 7 dager

Som Ida,
vil jeg kunne angre når jeg sletter en oppskrift ved et uhell,
slik at jeg ikke mister oppskriften med alt jeg har lagt til.

**Akseptansekriterier:**

**Gitt** at jeg sletter en lagret oppskrift
**Så** kommer jeg til Oppskrifter med meldingen «Oppskriften «X» er slettet» og en «Angre»-knapp, og oppskriften ligger i «Nylig slettet»

**Gitt** at jeg trykker «Angre» (eller «Hent tilbake» på siden Nylig slettet)
**Så** er oppskriften tilbake med ingredienser, steg, notater, vurdering, merkelapper, favoritt, mappe, tatt i bruk forslag og plass i ukemeny og handlelister, og jeg kommer til den

**Gitt** at en oppskrift har ligget i Nylig slettet i 7 dager
**Så** er den borte for godt og kan ikke hentes tilbake

**Gitt** at jeg velger «Slett for godt» på Nylig slettet og bekrefter
**Så** er oppskriften borte for godt med en gang

**Gitt** at jeg ikke er innlogget, eller oppskriften er slettet av en annen bruker
**Så** ser og henter jeg ingenting


### Story 6.12: Hva kan jeg lage? ut fra «Har hjemme»

Som Ida,
vil jeg skrive hva jeg har hjemme og se hvilke av oppskriftene mine jeg kan lage,
slik at jeg slipper å bla gjennom alt for å finne noe som passer.

**Akseptansekriterier:**

**Gitt** at jeg har lagrede oppskrifter og har lagt inn ting jeg har hjemme
**Så** viser siden «Hva kan jeg lage?» oppskriftene gruppert som «Kan lages nå», «Mangler 1–2 ting» og «Mangler flere ting», med hva jeg har og hva som mangler

**Gitt** at jeg legger til eller fjerner noe jeg har hjemme
**Så** oppdateres treffene med en gang, og listen er den samme som «Har hjemme» på handlelisten

**Gitt** at ingen oppskrift har noe jeg har hjemme, eller jeg ikke har lagt inn noe
**Så** får jeg en forklarende tekst i stedet for en tom side

**Gitt** at jeg ikke er innlogget, eller ikke har oppskrifter
**Så** blir jeg bedt om å logge inn, eller får vite at samlingen er tom

### Story 6.13: Tilfeldig middagsforslag

Som Ida,
vil jeg få et tilfeldig forslag fra samlingen min,
slik at jeg slipper å bestemme hva vi skal ha til middag.

**Akseptansekriterier:**

**Gitt** at jeg har lagrede oppskrifter
**Så** gir «Foreslå en middag» en tilfeldig oppskrift med tittel, tid og lenke til oppskriften

**Gitt** at jeg trykker «Foreslå en annen»
**Så** får jeg en annen oppskrift enn den jeg nettopp fikk, så lenge det finnes flere å velge blant

**Gitt** at jeg velger «Bare favoritter» og/eller en høyeste tid
**Så** trekkes forslaget bare blant oppskrifter som passer, og antallet vises

**Gitt** at ingen oppskrifter passer filteret, eller jeg ikke har oppskrifter
**Så** får jeg en forklarende tekst i stedet for en knapp, og er jeg ikke innlogget blir jeg bedt om å logge inn

### Story 6.14: Lim inn tekst som oppskrift

Som Ida,
vil jeg lime inn en oppskrift som tekst,
slik at jeg kan lagre oppskrifter fra meldinger, PDF-er og bøker uten å skrive alt om.

**Akseptansekriterier:**

**Gitt** at jeg er på Importer
**Så** er det en lenke «Lim inn tekst» til siden `/lim-inn`

**Gitt** at jeg limer inn en tekst og trykker «Lag utkast»
**Så** fylles skjemaet «Legg inn selv» med tittel, porsjoner, tid, ingredienser og steg fra teksten, og ingenting lagres før jeg trykker «Lagre oppskrift»

**Gitt** at teksten har overskriftene «Ingredienser» og «Fremgangsmåte»
**Så** deles den etter dem; uten overskrifter regnes korte linjer med mengde som ingredienser og resten som steg

**Gitt** at jeg trykker «Lag utkast» uten tekst, eller teksten ikke ga ingredienser eller tittel
**Så** får jeg en forklarende melding, og jeg kan rette utkastet for hånd

**Gitt** at jeg ikke er innlogget
**Så** blir jeg bedt om å logge inn

### Story 6.15: Eksport og import av oppskrifter som fil

Som Ida,
vil jeg laste ned alle oppskriftene mine som én fil og legge dem inn igjen senere eller på en annen konto,
slik at jeg har en sikkerhetskopi og ikke er låst til én konto.

**Akseptansekriterier:**

**Gitt** at jeg har lagrede oppskrifter og er på «Eksport og import» (lenke fra Importer)
**Så** laster «Last ned oppskriftene» ned én JSON-fil med alle mine lagrede oppskrifter, med ingredienser, steg, mappe, merkelapper, notater, vurdering og favoritt

**Gitt** at jeg velger en slik fil og trykker «Importer oppskriftene»
**Så** legges oppskriftene til i samlingen min, mapper som mangler opprettes, og jeg får vite hvor mange som ble lagt til

**Gitt** at jeg allerede har en oppskrift med samme tittel og kilde
**Så** hoppes den over, slik at samme fil kan importeres flere ganger uten dubletter

**Gitt** at filen er ugyldig, feil format, for stor eller ikke JSON
**Så** får jeg en forklarende melding og ingenting lagres

**Gitt** at jeg ikke er innlogget
**Så** blir jeg bedt om å logge inn, og nedlastingen gir ingen data

### Story 6.16: Installerbar app (PWA)

Som Ida,
vil jeg legge RecipeMate på hjemskjermen og åpne den som en egen app,
slik at den er like rask å finne som andre apper, også når nettet er dårlig.

**Akseptansekriterier:**

**Gitt** at jeg åpner RecipeMate i en nettleser som støtter det
**Så** kan jeg legge appen til på hjemskjermen, med norsk navn, ikon (også maskerbart), farger fra designet og åpning uten nettleserlinje

**Gitt** at appen er installert eller åpnet i produksjonsbygg
**Så** lagres statiske filer, så appen starter raskt

**Gitt** at jeg åpner en side uten nett
**Så** får jeg siden «Du er frakoblet» med en «Prøv igjen»-knapp, ikke nettleserens feilside

**Gitt** at jeg er innlogget
**Så** lagres ingen av sidene mine, oppskrifter eller svar fra serveren på telefonen

### Story 6.17: Handlelisten uten nett

Som Ida,
vil jeg kunne se og krysse av i handlelisten i butikken selv om nettet faller ut,
slik at jeg ikke står uten liste.

**Akseptansekriterier:**

**Gitt** at jeg har sett handlelisten mens jeg var på nett
**Så** vises den sist sette listen (varer og hvem de er til) på siden «Du er frakoblet» når jeg åpner appen uten nett, med tidspunkt for når den sist ble oppdatert

**Gitt** at jeg er uten nett og krysser av en vare
**Så** huskes avkrysningen, også etter at siden er lastet på nytt, og jeg ser hvor mange som er igjen

**Gitt** at jeg logger ut
**Så** slettes den lagrede listen fra nettleseren

**Gitt** at jeg ikke har sett noen handleliste
**Så** står det på den frakoblede siden hvordan jeg får den

### Story 6.19: Dele samlingen med en annen konto

Som Ida,
vil jeg dele oppskriftene mine med noen jeg lager mat sammen med,
slik at vi slipper å legge inn de samme oppskriftene hver for oss.

**Akseptansekriterier:**

**Gitt** at jeg er på «Deling» og skriver e-posten til en annen RecipeMate-konto
**Så** sendes en invitasjon, og den står som «Venter på svar» hos meg

**Gitt** at e-posten ikke har en konto, er min egen, eller jeg har invitert den før
**Så** får jeg en forklarende melding og ingenting deles

**Gitt** at jeg har fått en invitasjon
**Så** kan jeg godta eller avslå den, og etter at jeg har godtatt ser jeg oppskriftene til den andre under «Delt med deg»

**Gitt** at jeg åpner en oppskrift fra en delt samling
**Så** ser jeg den uten knapper for å endre, slette eller lagre, med «Delt av <e-post>» og «Kopier til min samling»

**Gitt** at jeg kopierer en delt oppskrift
**Så** får jeg min egen kopi (uten mappe, notater, vurdering og favoritt) som jeg kan endre fritt, uten at originalen endres

**Gitt** at en av oss avslutter delingen
**Så** forsvinner tilgangen begge veier, og oppskriftene er ikke synlige lenger

### Story 6.18b: Snarveier til de mindre sidene på forsiden

Som Ida,
vil jeg finne «Hva kan jeg lage?», middagsforslag, deling, eksport og «Nylig slettet» uten å gå via Oppskrifter,
slik at jeg ikke må huske hvor de ligger.

**Akseptansekriterier:**

**Gitt** at jeg er på forsiden
**Så** står det en rad med snarveier under «Gå rett til», merket «Og dessuten», til «Hva kan jeg lage?», Middagsforslag, Deling, Eksport og import og Nylig slettet

**Gitt** at jeg trykker på en av snarveiene
**Så** kommer jeg til den siden

**Gitt** at jeg er på Oppskrifter
**Så** står lenkene fortsatt ved overskriften, som før

### Story 6.20b: Statistikk over samlingen

Som Ida,
vil jeg se hvilke retter jeg lager oftest og hva jeg aldri har laget,
slik at jeg får brukt hele samlingen og ikke lager det samme hver uke.

**Akseptansekriterier:**

**Gitt** at jeg har lagrede oppskrifter
**Så** viser siden «Statistikk» antall oppskrifter, hvor mange ganger jeg har krysset av «Laget i dag», antall favoritter og antall planlagte middager

**Gitt** at jeg har krysset av «Laget i dag» på noen oppskrifter
**Så** står de i «Laget oftest» med antall ganger, og i «Sist laget» med dato, nyeste først, og jeg kan trykke på en av dem for å åpne oppskriften

**Gitt** at jeg ikke har laget alle oppskriftene
**Så** står det hvor mange jeg ikke har laget ennå

**Gitt** at jeg har vurdert, sortert i mapper og satt merkelapper
**Så** ser jeg de best vurderte, snittvurdering og snittid, og hvordan oppskriftene fordeler seg på mapper, merkelapper og kilder

**Gitt** at jeg ikke har lagret noen oppskrifter, eller ikke er innlogget
**Så** får jeg en forklarende tekst eller blir bedt om å logge inn

### Story 6.21b: Angre «Laget i dag» og snarvei til statistikk

Som Ida,
vil jeg kunne angre at jeg trykket «Laget i dag», og komme til statistikken fra oppskriften,
slik at en feil ikke ødelegger tallene og jeg raskt ser hva jeg har laget.

**Akseptansekriterier:**

**Gitt** at jeg nettopp har trykket «Laget i dag»
**Så** står det en «Angre»-knapp ved siden av, og når jeg trykker den, går antall og «sist laget» tilbake til det de var

**Gitt** at jeg angrer den eneste gangen oppskriften er laget
**Så** står det «Ikke laget ennå.» igjen

**Gitt** at jeg ser «Sist laget …» på oppskriften
**Så** står det en lenke «Se statistikk» under, som åpner statistikksiden

### Story 6.22b–6.25b: Små forbedringer etter statistikken

Som Ida,
vil jeg at valgene mine huskes, at jeg kan angre små feil, at statistikken kan vise en periode, og at forslagene virker selv når språkmodellen er opptatt,
slik at siden føles ferdig i hverdagen.

**Akseptansekriterier:**

**Gitt** at jeg har valgt filter på middagsforslag
**Så** er de samme valgene på plass neste gang jeg åpner siden på samme enhet

**Gitt** at jeg nettopp har fjernet en merkelapp eller en oppføring i ukemenyen
**Så** står det en «Angre»-knapp som legger den tilbake

**Gitt** at jeg ser statistikken
**Så** kan jeg velge «Siste 30 dager», «I år» eller «Alt», og tallene for «laget» følger valget

**Gitt** at språkmodellen er opptatt
**Så** får jeg enkle forslag og en forklaring i stedet for en feilmelding

### Story 6.26b: rettinger (sak 011 og basisvarer)

Som bruker
vil jeg at «Lag konto» virker også rett etter at siden er åpnet, og at vann, salt og pepper ikke står som noe jeg mangler.

**Gitt** at jeg åpner «Lag konto» og sender skjemaet med en gang
**Så** kommer e-posten med (sak 011)

**Gitt** en oppskrift med «vann», «salt» eller «pepper»
**Så** regnes de verken som hjemme eller som mangler i «Hva kan jeg lage?», men «saltet smør» og «pepperrot» gjør det

### Story 6.27b: sammensatte ord i «Hva kan jeg lage?»

Som bruker
vil jeg at «mel» hjemme passer til «hvetemel» og «maismel» i en oppskrift.

**Gitt** at jeg har «mel» hjemme
**Så** passer det til oppskriftsord som slutter på «mel», men ikke til «melis»

**Gitt** at jeg har «melk», «olje» eller «sukker» hjemme
**Så** passer det ikke til «kokosmelk», «olivenolje» eller «rørsukker»

### Story 6.28b: stor forbokstav i ingredienser og steg

Som bruker
vil jeg at ingredienser og hver setning i stegene begynner med stor bokstav.

**Gitt** ingrediensen «2 dl melk» og steget «rør godt. la hvile.»
**Så** vises «2 dl Melk» og «Rør godt. La hvile.», også på oppskrifter som er lagret fra før

**Gitt** forkortelser som «ca.» og tall som «1.5 dl»
**Så** får ordet etter ikke stor bokstav, og tallet står urørt

### Story 6.29b–6.31b: samme navn overalt, angre på mapper, egne snarveier

Som bruker
vil jeg at navnene ser like ut på alle sider, at jeg kan angre sletting av en mappe, og at jeg velger hvilke snarveier som vises på forsiden.

**Gitt** at en ingrediens står som «melk»
**Så** vises den som «Melk» i kokemodus, handleliste og «Har hjemme»

**Gitt** at jeg har slettet en mappe
**Så** står en «Angre»-knapp som lager mappen på nytt med oppskriftene i

**Gitt** at jeg trykker «Tilpass» på forsiden
**Så** kan jeg skjule og vise snarveier, og valget er der neste gang på samme enhet

### Story 6.32b: delelister i ingredienser

Som bruker
vil jeg dele ingrediensene i lister, for eksempel «Kanelboller» og «Fyll».

**Gitt** at jeg skriver «Fyll:» på en egen linje i ingrediensfeltet
**Så** blir linjene under en egen liste med overskriften «Fyll»

**Gitt** at jeg redigerer en oppskrift med flere lister
**Så** står listene som overskrifter med kolon i feltet

### Story 6.33b–6.34b: utbytte uten porsjoner og delt fremgangsmåte

Som bruker
vil jeg la antall porsjoner stå tomt og skrive hva oppskriften gir, og dele «Slik gjør du» i deler.

**Gitt** at jeg lager en kake uten antall porsjoner og skriver «ca. 12 boller» under Utbytte
**Så** lagres oppskriften, den viser «Gir: ca. 12 boller», og jeg blir ikke spurt om antall

**Gitt** at jeg skriver «Glasur:» på en egen linje i stegene
**Så** vises stegene etter den som egen del med overskrift, nummerert fra 1

### Story 6.35b: «Hentet fra …» i kildelinjen

Som bruker
vil jeg se hvor oppskriften kommer fra.

**Gitt** en importert oppskrift fra Tine
**Så** står det «Hentet fra Tine» øverst, som lenke til originalen i ny fane

**Gitt** en oppskrift jeg har skrevet selv
**Så** står det fortsatt «Lagt inn selv»

### Story 6.36b: oversette engelske oppskrifter til norsk

Som bruker
vil jeg beholde en engelsk oppskrift på engelsk, men kunne vise den på norsk.

**Gitt** at en oppskrift er på engelsk
**Så** finnes knappen «Oversett til norsk», og den norske versjonen lagres

**Gitt** at en oppskrift har en norsk versjon
**Så** kan jeg bytte mellom «Original» og «Norsk», og originalen er uendret

**Gitt** at språkmodellen ikke er slått på
**Så** får jeg en forklaring i stedet for en falsk oversettelse

### Story 6.37b: norsk oversettelse i handleliste og ukemeny

Som bruker
vil jeg at handlelisten og ukemenyen bruker den norske versjonen når jeg har slått den på.

**Gitt** at en oppskrift har en norsk versjon som er slått på
**Så** bruker handlelisten og «Hva kan jeg lage?» de norske ingrediensene, og ukemenyen den norske tittelen

**Gitt** at jeg bytter tilbake til «Original»
**Så** er originalens ingredienser og tittel brukt igjen

## Epic 7: Sikkerhet, design og tilgjengelighet

Appen skal være trygg nok til å få en offentlig adresse.

### Story 7.1: sikkerhetsgjennomgang

Som bruker
vil jeg at kontoen og oppskriftene mine er trygge, også når appen ligger på nettet.

**Gitt** at noen prøver mange passord for én e-post
**Så** stoppes de etter 10 feil i et kvarter, med samme svar uansett om e-posten har konto

**Gitt** en innloggingslenke med `?neste=` som peker til en annen side (også med skjulte tegn)
**Så** havner brukeren på forsiden i appen etter innlogging

**Gitt** at en annen side prøver å vise appen i en ramme
**Så** nekter nettleseren (sikkerhetshoder)

**Gitt** en sikkerhetskopi mellom 1 og 5 MB
**Så** kan den importeres

### Story 7.2: sakene i issues-mappen som GitHub-issues

Som sensor og utvikler
vil jeg se feil og endringer under «Issues» på GitHub, ikke bare som filer.

**Gitt** en sak i `issues/` som ikke finnes på GitHub
**Så** lages den ved neste push til main, med samme tittel og innhold og lenke til fila

**Gitt** at status i fila er «Løst»
**Så** er GitHub-saken lukket; endres fila, oppdateres saken (ingen dubletter)

### Story 7.3: nytt designsystem

Som bruker
vil jeg at appen ser ryddig og gjennomtenkt ut, ikke som en standardmal.

**Gitt** at appen åpnes i lys eller mørk modus
**Så** brukes den nye paletten (lys grå bunn, hvite flater, furugrønn aksent, sennepsgul markering) med kontrast etter WCAG 2.2 AA

**Gitt** et oppskriftsnavn eller en overskrift
**Så** står den i Young Serif, og annen tekst i Inter; skriftene lastes fra repoet, så bygget ikke trenger nett

### Story 7.4: ny oppskriftsside

Som kokk
vil jeg se bildet og all nøkkelinfo øverst, og på stor skjerm ingrediensene til venstre og stegene til høyre.

**Gitt** en oppskrift
**Så** står bildet (om det finnes), tittelen, infolinjen og én verktøylinje øverst, med Kokemodus som hovedknapp og sjeldnere handlinger i «Mer»

**Gitt** stor skjerm
**Så** står ingrediensene (med porsjonsvelger) til venstre og stegene til høyre, og vurdering, merkelapper og notater på en egen rad under

**Og** deloverskrifter er markert i sennepsgult og stegene har store nummer, i lys og mørk modus

### Story 7.5: egne bilder i oppskriftene

Som bruker
vil jeg laste opp et bilde av retten, så jeg ser hva jeg lager.

**Gitt** en lagret oppskrift jeg eier
**Når** jeg velger «Legg til bilde» og et JPG-, PNG- eller WebP-bilde under 10 MB
**Så** vises bildet øverst på oppskriftssiden, uten GPS-posisjon og andre skjulte data

**Gitt** at noen uten tilgang til oppskriften prøver å åpne bildet
**Så** finnes det ikke for dem (404)

**Og** bilder fra kildesidene brukes ikke (NFR-7, bekreftet av Maja 2026-12-09)

### Story 7.6: lite bilde på oppskriftskortene

Som bruker
vil jeg se bildet av retten på kortene i Oppskrifter, så jeg kjenner igjen oppskriftene raskt.

**Gitt** en oppskrift med eget bilde
**Så** står et lite, kvadratisk utsnitt mellom tittelen og hjertet på kortet (Oppskrifter, mapper, Favoritter)

**Gitt** en oppskrift uten bilde
**Så** ser kortet ut som før, uten tom plass

### Story 7.7: Oppskrifter-siden og toppmenyen

Som bruker
vil jeg at Oppskrifter-siden og toppmenyen er ryddige, med de viktigste verktøyene synlige.

**Gitt** Oppskrifter-siden
**Så** står Hva kan jeg lage?, Middagsforslag og Lag handleliste som knapper ved tittelen, og Statistikk, Deling og Nylig slettet i «Mer»

**Og** nedtrekkslistene ser like ut i alle nettlesere, i lys og mørk modus

**Gitt** at jeg er logget inn
**Så** viser toppmenyen en rund forbokstav i stedet for hele e-posten, og e-posten leses opp av skjermlesere

### Story 7.8: forsiden og Importer i ny design

Som bruker
vil jeg at forsiden og Importer-siden har samme utseende som resten av appen.

**Gitt** forsiden og Importer-siden
**Så** bruker de overskriftsfonten, fargene og knappeformen fra designsystemet, i lys og mørk modus

**Og** hovedknappene er runde, kortene har tynne kantlinjer, og de andre veiene inn står under en tynn linje på Importer

### Story 7.9: Handleliste og Ukemeny i ny design

Som bruker
vil jeg at Handleliste og Ukemeny har samme utseende som resten av appen.

**Gitt** Handleliste, Ukemeny og kokemodus
**Så** har hovedknappene lesbar tekst i lys og mørk modus, dagene og de lagrede listene har titler i overskriftsfonten, og felt og knapper har samme form som ellers

### Story 7.10: appikoner og siste finpuss

Som bruker
vil jeg at appikonet og skjemaene passer til den nye designen.

**Gitt** at appen legges på hjemskjermen
**Så** har ikonet samme grønne farge og Young Serif-«R» som resten av appen

**Og** innloggingsskjemaet og «Legg inn selv»-skjemaet har runde knapper og hvite felt som ellers

### Story 7.11: automatisk test av tilgjengelighet

Som bruker som har nedsatt syn eller styrer med tastatur, skjermleser eller stemme
vil jeg at alle sidene følger WCAG 2.1 AA, og at det sjekkes automatisk hver gang appen endres.

**Gitt** ende-til-ende-testene
**Så** kjøres axe-core på alle sidene, i lys og mørk modus, ved 360 og 1280 px, og testen feiler ved brudd på WCAG 2.1 A eller AA eller hvis en side ruller sidelengs

**Og** resultatet står i `docs/tilgjengelighet.md`, med det verktøyene ikke kan sjekke

### Story 7.12: felles ordmatching i domenet

Som utvikler
vil jeg at all matching av ingrediensnavn bruker de samme byggesteinene,
slik at samme ord ikke behandles på ulike måter ved et uhell (tiltak A5 fra retrospektiven for Epic 5).

**Gitt** omregning mellom dl og gram, ingredienser per steg, enkle forslag, forslag i stegene og «Hva kan jeg lage?»
**Så** bruker alle `src/domain/word-match.ts` til normalisering, ordsplitting, sammensatte ord og bøyning, og oppførselen er uendret

**Og** forskjellene som er med vilje (for eksempel at «mel» passer til «hvetemel», men «melk» ikke til «kokosmelk»), står i en test

### Story 7.13: uavhengig gjennomgang og rettinger

Som utvikler
vil jeg at de viktigste delene av appen er gjennomgått av noen som ikke skrev koden,
slik at feil som egen gjennomgang overså, blir funnet og rettet.

**Gitt** kontoer og innlogging, tilgang mellom kontoer og deling, og egne bilder og import
**Når** tre uavhengige agenter går gjennom koden
**Så** er hvert funn sjekket på nytt, rettet med test eller dokumentert, og står i triageloggen i spec-7-13 og i `issues/015`–`018`

### Story 7.14: delt handleliste (FR-42)

Som Ida, som deler samlingen med Per,
vil jeg at vi handler fra de samme listene,
slik at vi kan dele på handlingen og se hva den andre allerede har lagt i kurven.

**Akseptansekriterier:**

**Gitt** at Ida deler samlingen med Per, og Per har godtatt
**Når** Per åpner Handleliste
**Så** står Idas handleliste for uka og Idas lagrede handlelister under «Delt med deg»

**Gitt** at Per har åpnet en av Idas handlelister
**Når** han krysser av en vare
**Så** er den krysset av for Ida også, og Ida ser det etter noen sekunder uten å laste siden på nytt

**Gitt** at Per har åpnet en av Idas handlelister
**Når** han endrer oppskrifter eller porsjoner og lagrer listen
**Så** lagres den hos Ida; han kan bare velge oppskrifter fra Idas samling, og bare Ida kan slette listen

**Gitt** en lagret handleliste
**Så** huskes avkrysningene, også når listen ikke er delt

**Gitt** at delingen avsluttes, eller at noen som ikke har fått en godtatt deling prøver
**Så** finnes ikke Idas lister for dem
