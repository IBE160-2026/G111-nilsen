---
title: RecipeMate – EXPERIENCE
status: draft
created: 2026-11-04
updated: 2026-12-11
sources:
  - ../../prds/prd-RecipeMate-2026-11-04/prd.md
  - DESIGN.md
---

## Foundation

- **Form-faktor:** responsiv webapp, mobil først (fra 360 px), også for nettbrett og desktop.
- **Visuell identitet:** se `DESIGN.md`. Ved konflikt mellom dette dokumentet, `DESIGN.md` og mockupene gjelder spine-dokumentene (`DESIGN.md` og `EXPERIENCE.md`).
- **UI-system:** ingen ferdig komponentpakke. Komponentene er beskrevet her og i `DESIGN.md`.
- **Mockuper:** [`mockups/key-screens.html`](mockups/key-screens.html) viser Oppskrift (lys og mørk), Importer med feilmelding og Samlingen med tom mappe. Designretningene som ble vurdert ligger i [`.working/directions-3.html`](.working/directions-3.html) (A ble valgt). I desember (Epic 7) ble designen byttet ut: Maja valgte en blanding av retning B «Nordisk ro» og C «Matbok», med Young Serif i overskrifter og Inter i brødtekst. Den gjeldende designen står i `DESIGN.md`; mockupene viser den gamle. Skjermene Manuell innlegging, Mapper og Favoritter bygges ut fra tabellene i dette dokumentet.

## Information Architecture

Toppmenyen har seks punkter: Importer, Oppskrifter, Mapper, Favoritter, Ukemeny og Handleliste. Logoen går til forsiden, som er startsiden fra Story 6.4e. Til høyre står en rund forbokstav for kontoen (e-posten vises når man holder over, og leses av skjermleseren) og «Logg ut», eller «Logg inn» uten konto (Story 7.7). De mindre sidene nås fra forsiden («Og dessuten») og fra Oppskrifter. «Samlingen» heter «Oppskrifter» i grensesnittet.

| Skjerm | Hva den gjør | Nås fra | Krav |
|---|---|---|---|
| **Forside** (startside, 6.4e) | Hva appen gjør, «Hent en oppskrift», kort til hovedsidene og «Og dessuten» med snarveier brukeren velger selv | Logo | FR-43 |
| **Importer** | Lenkefelt, «Hent oppskrift», og under en tynn linje veiene til «Legg inn selv», «Lim inn tekst» og «Eksport og import» | Toppmeny, forside, tom samling | FR-1, FR-2 |
| **Legg inn selv** | Skjema: tittel, antall porsjoner eller utbytte, tid, ingredienser og steg (én per linje, deler med kolon) | Importer, feilmelding | FR-4 |
| **Lim inn tekst** (6.14) | Tekstfelt, «Lag utkast», så skjemaet «Legg inn selv» ferdig utfylt | Importer | FR-36 |
| **Oppskrift** | Eget bilde, tittel, infolinje, verktøylinje, ingredienser med porsjonsvelger, steg, vurdering, merkelapper, notater, forslag og lagre-linjen | Import, lister | FR-3, FR-5–FR-11, FR-13, FR-15, FR-17, FR-29, FR-30, FR-34, FR-45, FR-46 |
| **Oppskrifter** | Alle lagrede oppskrifter som kort med lite bilde; søk, filter og «Sorter etter». Ved tittelen: «Hva kan jeg lage?», «Middagsforslag», «Lag handleliste» og «Mer» (Statistikk, Deling, Nylig slettet) | Toppmeny | FR-16, FR-20, FR-34 |
| **Mapper** | Liste over mapper med antall oppskrifter; opprett, gi nytt navn, slett | Toppmeny | FR-14 |
| **Mappe** | Oppskriftene i én mappe | Mapper | FR-14, FR-16 |
| **Favoritter** | Alle favoritter | Toppmeny | FR-15, FR-16 |
| **Ukemeny** (6.4) | Én boks per dag med oppskrifter og antall porsjoner; søk etter lagret oppskrift, og den legges på dagen med en gang den velges (ingen «Legg til»-knapp); forrige/neste uke; «Lag handleliste for uka» | Toppmeny | FR-31 |
| **Handleliste** (v2) | Velg oppskrifter og antall, sammenslått liste med avkrysning og «Kopier listen», «Har hjemme», «Lagrede handlelister» og «Delt med deg» (7.14): handlelistene til dem som deler samlingen med deg | Toppmeny, Oppskrifter, Ukemeny | FR-23, FR-24, FR-31, FR-42 |
| **Kokemodus** (v2) | Fullskjerm over oppskriften: ett steg om gangen, ingrediensene i steget | Oppskrift | FR-21 |
| **Alle uker** (6.4c–6.4d) | Lagrede uker, nyeste først, og en egen side per uke | Ukemeny | FR-31 |
| **Hva kan jeg lage?** (6.12) | «Har hjemme» og oppskriftene gruppert etter hvor mye som mangler | Oppskrifter, forside | FR-35 |
| **Middagsforslag** (6.13) | Tilfeldig oppskrift med filter på favoritter, tid og mapper | Oppskrifter, forside | FR-35 |
| **Statistikk** (6.20b) | Nøkkeltall, topplister og periode | Oppskrifter («Mer»), forside | FR-44 |
| **Deling** (6.19) | Invitere, «Du deler med», «Delt med deg», og den delte samlingen i bare lesing | Oppskrifter («Mer»), forside | FR-38 |
| **Nylig slettet** (6.11) | Slettede oppskrifter i 7 dager, «Hent tilbake» og «Slett for godt» | Oppskrifter («Mer»), forside | FR-34 |
| **Eksport og import** (6.15) | Last ned alle oppskrifter som fil, og legg inn en fil | Importer, forside | FR-36 |
| **Du er frakoblet** (6.16–6.17) | Vises uten nett, med den sist sette handlelisten | Uten nett | FR-37 |
| **Logg inn / Lag konto** (v2) | E-post og passord; sender tilbake dit brukeren kom fra | Toppmeny, «Logg inn for å lagre», sider som krever konto | FR-27 |

**Dialoger:** «Hvor mange er oppskriften laget for?» (FR-3), «Lagre i mappe» (velg mappe, ny mappe eller ingen), «Slette oppskriften?» og «Slette mappen?».

## Voice and Tone

- Norsk bokmål, du-form, korte setninger, vennlig og saklig. Ingen utropstegn og ingen spøk i feilmeldinger.
- Feilmeldinger sier hva som skjedde og hva brukeren kan gjøre: «Fant ingen oppskrift på siden. Lenken ser ut til å gå til en oversikt. Åpne selve oppskriften og lim inn den lenken, eller legg den inn selv.»
- Knapper er verb: «Hent oppskrift», «Lagre», «Ta i bruk», «Hopp over», «Legg inn selv».
- Bekreftelser er korte: «Lagret i Hverdag.»
- Eksempelforslag i demomodus merkes «Eksempelforslag» med forklaringen «Koble til en språkmodell for forslag til akkurat denne oppskriften.»

## Component Patterns

| Komponent | Oppførsel |
|---|---|
| Toppmeny | Alltid synlig øverst. Aktiv side markert. Under 768 px ligger logoen på egen linje og menypunktene under, fordelt over hele bredden. Med seks punkter står de under 560 px i to rader med tre i hver. Hvert punkt er minst 44 px høyt. |
| Lenkefelt | Fokuseres automatisk på Importer. Enter starter import. Knappen er deaktivert mens import pågår. |
| Porsjonsvelger | −/+ endrer med 1 innenfor 1–50. Tallet kan skrives inn; ugyldig verdi gir melding under feltet og beholder forrige verdi. «Tilbakestill til 4» vises når valgt ≠ opprinnelig. Opprinnelig antall kan endres via «oppr. 4 · endre». |
| Ingredienslinje | Trykk på hele linjen krysser av og fjerner avkrysning. Skalering endrer ikke avkrysning. |
| Steg | Nummerert, trykk krysser av som for ingredienser. |
| Forslagskort | «Få forslag» henter 1–3 forslag. «Ta i bruk» flytter forslaget til «Dine valgte forslag» øverst i forslagsdelen; «Hopp over» skjuler det. Et valgt forslag kan fjernes. |
| Verktøylinje (7.4) | Under tittelen på oppskriften: «Kokemodus» (fylt hovedknapp), «Rediger», bildeknappene og «Mer» («Lag egen variant», «Skriv ut»). Knappene er runde («pill»). «Mer» åpnes og lukkes ved trykk, lukkes med Esc og ved trykk utenfor, og åpner mot venstre når den står sist på stor skjerm. |
| Eget bilde (7.5–7.6) | Stort bilde øverst på oppskriften. «Legg til bilde», eller «Bytt bilde» og «Fjern bilde», i verktøylinjen. På kortene står et lite bilde i 4:3 mellom teksten og hjertet, like høyt som teksten, så kortet ikke blir høyere. |
| Lagre-linje | Fast nederst på oppskriftssiden. Før lagring: «Lagre». Etter lagring: mappenavn (trykk for å bytte) og hjerte for favoritt. |
| Oppskriftskort i lister | Hele kortet åpner oppskriften. Tittel i Young Serif, kilde og mappe, tid, stjerner, merkelapper og eget bilde. Hjertet kan trykkes direkte uten å åpne. |

## State Patterns

| Tilstand | Hvordan den vises |
|---|---|
| Import pågår | Knappen viser «Henter oppskriften …». Etter 10 sekunder: feilmeldingen om at siden ikke kunne hentes. |
| Import feilet | Feilmelding under lenkefeltet, lenken står igjen i feltet, og en knapp «Legg inn selv». Tre varianter: ugyldig lenke, siden kunne ikke hentes, ingen oppskrift funnet. |
| Porsjonsantall mangler | Dialog før oppskriften vises: «Hvor mange er oppskriften laget for?» med porsjonsvelger. |
| Duplikat | «Du har allerede lagret denne oppskriften» med lenke til den. |
| Henter forslag | Plassholdere i forslagsdelen og teksten «Lager forslag …». |
| Forslag feilet | «Fikk ikke laget forslag akkurat nå. Prøv igjen senere.» Resten av siden virker. |
| Demomodus | Merket «Eksempelforslag» over forslagene. |
| Tom samling | «Du har ingen lagrede oppskrifter ennå.» og knappen «Importer din første oppskrift». |
| Tom mappe / ingen favoritter | Kort forklaring og vei videre: «Legg oppskrifter i mappen fra oppskriftssiden.» / «Trykk på hjertet på en oppskrift for å gjøre den til favoritt.» |
| Lagret | Kort bekreftelse nederst i 3 sekunder, leses opp av skjermleser. |

## Interaction Primitives

- Trykk og klikk. Ingen sveip eller lange trykk, slik at alt også virker med mus og tastatur.
- Trykkflater minst 44 × 44 px.
- Endringer i porsjonsantall og avkrysning skjer umiddelbart uten innlasting.
- Sletting krever bekreftelse i dialog. Fra Epic 6 kommer «Angre» rett etter sletting av oppskrifter og mapper, og når merkelapper, retter i ukemenyen og «Laget i dag» fjernes med ett trykk.

## Accessibility Floor

- All funksjonalitet kan nås med tastatur i logisk rekkefølge, med synlig fokusmarkering.
- Alle skjemafelt har synlige etiketter. Feilmeldinger knyttes til feltet (`aria-describedby`).
- Avkrysning er ekte avkrysningsbokser med etikett (ingrediensen eller steget).
- Porsjonsvelgeren har etikett, og endret antall annonseres for skjermlesere.
- Statusmeldinger (lagret, import feilet) leses opp (`aria-live`).
- Tekst kan forstørres til 200 % uten at innhold forsvinner.
- En knapps tilgjengelige navn begynner med teksten på knappen (WCAG 2.5.3), for eksempel «+ ½ porsjon».
- Alle sider måles automatisk mot WCAG 2.1 AA med axe i lys og mørk modus, ved 360 og 1280 px (Story 7.11, `docs/tilgjengelighet.md`).

## Responsive & Platform

- **< 768 px:** én kolonne. Rekkefølge på oppskrift (fra 7.4): bilde, tittel, infolinje (kilde, tid, porsjoner), verktøylinje, ingredienser med porsjonsvelger, steg, vurdering, merkelapper, notater, forslag.
- **≥ 768 px:** ingredienser og porsjonsvelger til venstre, steg til høyre; vurdering, merkelapper og notater i et rutenett under, så forslag.
- Lys eller mørk modus følger systemet.

## Key Flows

**UJ-1. Ida lager taco til fem** (oppskrift skrevet for 4)
1. Ida åpner RecipeMate. Importer er startsiden og lenkefeltet har fokus.
2. Hun limer inn lenken og trykker «Hent oppskrift».
3. Oppskriften vises i fast format med «Antall porsjoner 4».
4. Hun trykker + én gang. **Klimaks:** alle mengder oppdateres med en gang, «400 g kjøttdeig» blir «500 g», og løken får merket «ca.».
5. Hun trykker «Lagre», velger mappen «Hverdag» og trykker hjertet. Bekreftelsen «Lagret i Hverdag.» vises.
6. Under matlagingen krysser hun av ingrediensene etter hvert.
- *Kanttilfelle:* siden oppgir ikke porsjoner. Dialogen spør først hvor mange oppskriften er laget for.

**UJ-2. Tor prøver et forslag** (engelsk blogg, laget for 2)
1. Tor importerer, setter antall til 5 og ser «3 egg (ca.)».
2. Han trykker «Få forslag» og får tre forslag.
3. **Klimaks:** han trykker «Ta i bruk» på sitronforslaget. Det flyttes til «Dine valgte forslag».
4. Han lagrer i «Helg». Forslaget er der neste gang han åpner oppskriften.
- *Kanttilfelle:* lenken går til en oversiktsside. Feilmeldingen «Fant ingen oppskrift på siden» vises med knappen «Legg inn selv».

**UJ-3. Ida finner favoritten**
1. Ida trykker «Favoritter» i toppmenyen.
2. **Klimaks:** tacooppskriften ligger øverst. Hun åpner den, og den står på 5 porsjoner som sist.
3. Hun endrer til 3 og lager maten.

## Versjon 2 (2026-11-10)

Mønstrene over gjelder også for det som kom i versjon 2. Det som er nytt:

- **Porsjonsvelger:** «+ ½» og en glidebryter fra 0,5 til 50 under feltet (FR-19).
- **Oppskrifter:** søkefelt, «Bare favoritter» og mappevalg over listen; treffantall leses opp; «Nullstill søk» ved ingen treff (FR-20).
- **«Vis mengder i»:** radiogruppe «Som i oppskriften / Volum (dl) / Vekt (gram)» over ingrediensene og i handlelisten; omregnede mengder merkes «ca.» (FR-22).
- **Forslag i oppskriften:** en ingredienslinje fra et forslag har merket «Forslag»; et stegforslag står uthevet inne i stegteksten og leses opp som «Forslag:» (FR-26). Uten nøkkel heter merket på forslagene «Enkle forslag» (FR-25).
- **Uten konto:** sider som krever konto viser «Logg inn for å se dette» med «Logg inn» og «Lag konto»; lagre-linjen viser «Logg inn for å lagre» (FR-27).

Fullstendig oppførsel per skjerm står i `spec-5-1` til `spec-5-13` under `_bmad-output/implementation-artifacts/`.

## Epic 6 og 7 (2026-12-11)

Mønstrene over gjelder fortsatt. Det som kom i Epic 6 og 7:

- **Tidtaker i kokemodus:** tider i stegteksten blir knapper («Start tidtaker: 15 min»). Flere kan gå samtidig, og når tiden er ute, kommer beskjed, lyd, vibrasjon og blinkende fanetittel (FR-32).
- **Oversettelse:** på oppskrifter som ser engelske ut, står «Oversett til norsk» over ingrediensene; etterpå byttes det mellom «Original» og «Norsk» (FR-45).
- **Delt oppskrift:** «Delt av …» øverst, ingen verktøy for å endre, og «Kopier til min samling» (FR-38).
- **Delt handleliste (7.14):** «Delt med deg» nederst på Handleliste, med eierens uke og lagrede lister. I en delt liste står «Handlelisten til …» øverst, lenken til ukemenyen vises ikke, og den andres avkrysninger kommer fram av seg selv innen noen sekunder. Eieren ser «Delt med …» over listen (FR-42).
- **Design (7.3–7.10):** farger, skrift og knapper fra `DESIGN.md`. Overskrifter og oppskriftsnavn i Young Serif, resten i Inter. Hovedknapper er fylte og runde, sekundærknapper har omriss, nedtrekkslister har egen pil, og felt er hvite mot den lyse bakgrunnen.
- **Appikon:** grønn bunn med «R» i Young Serif (7.10).

Fullstendig oppførsel per skjerm står i specene for Epic 6 og 7 under `_bmad-output/implementation-artifacts/`.
