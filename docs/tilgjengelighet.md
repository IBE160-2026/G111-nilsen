# Tilgjengelighet i RecipeMate

Rapport fra Story 7.11, 11. desember 2026. Standard: WCAG 2.1, nivå A og AA.

## Slik testes det

`e2e/tilgjengelighet.spec.ts` kjører [axe-core](https://github.com/dequelabs/axe-core) (via `@axe-core/playwright`) på alle sidene i appen, med reglene for WCAG 2.0 og 2.1, nivå A og AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`). Hver side måles:

- i lys og mørk modus,
- ved 360 px (mobil) og 1280 px (stor skjerm), som er de to prosjektene i `playwright.config.ts`,
- og med en sjekk av at siden ikke ruller sidelengs.

Testen lager sin egen konto med en lagret oppskrift i en mappe, et forslag tatt i bruk, favoritt, vurdering, merkelapp, «Laget i dag», en rett i ukemenyen og noe i «Har hjemme», så sidene ikke er tomme. I tillegg måles noen tilstander: «Mer»-menyene åpne, forslagene hentet, dialogen «Lagre i mappe» og kokemodus.

Testen kjører med de andre ende-til-ende-testene (`npm run test:e2e`) og i CI på hver push. Den feiler hvis axe finner et brudd eller en side ruller sidelengs, og skriver da hvilken side, hvilken regel og hvilke elementer det gjelder. Resultatet av hver kjøring ligger i `.e2e/tilgjengelighet-*.json`.

## Resultat

31 sider og tilstander × 2 bredder × 2 fargemodi = 124 målinger. Alle 124 er uten brudd, og ingen side ruller sidelengs.

| Innlogget | Side | Adresse | 360 lys | 360 mørk | 1280 lys | 1280 mørk |
| --- | --- | --- | --- | --- | --- | --- |
| nei | Forside | `/` | ok | ok | ok | ok |
| nei | Logg inn | `/logg-inn` | ok | ok | ok | ok |
| nei | Lag konto | `/ny-konto` | ok | ok | ok | ok |
| nei | Hent en oppskrift | `/importer` | ok | ok | ok | ok |
| nei | Logg inn for å se dette | `/oppskrifter` | ok | ok | ok | ok |
| nei | Du er frakoblet | `/frakoblet` | ok | ok | ok | ok |
| nei | Fant ikke siden | `/finnes-ikke` | ok | ok | ok | ok |
| ja | Forside | `/` | ok | ok | ok | ok |
| ja | Hent en oppskrift | `/importer` | ok | ok | ok | ok |
| ja | Legg inn selv | `/ny` | ok | ok | ok | ok |
| ja | Lim inn tekst | `/lim-inn` | ok | ok | ok | ok |
| ja | Oppskrifter | `/oppskrifter` | ok | ok | ok | ok |
| ja | Oppskrifter, «Mer» åpen | `/oppskrifter` | ok | ok | ok | ok |
| ja | Oppskrift | `/oppskrift/{id}` | ok | ok | ok | ok |
| ja | Oppskrift med forslag | `/oppskrift/{id}` | ok | ok | ok | ok |
| ja | Oppskrift, «Mer» åpen | `/oppskrift/{id}` | ok | ok | ok | ok |
| ja | Oppskrift, «Lagre i mappe» åpen | `/oppskrift/{id}` | ok | ok | ok | ok |
| ja | Kokemodus | `/oppskrift/{id}` | ok | ok | ok | ok |
| ja | Rediger | `/oppskrift/{id}/rediger` | ok | ok | ok | ok |
| ja | Mapper | `/mapper` | ok | ok | ok | ok |
| ja | Mappe | `/mapper/{id}` | ok | ok | ok | ok |
| ja | Favoritter | `/favoritter` | ok | ok | ok | ok |
| ja | Ukemeny | `/ukemeny` | ok | ok | ok | ok |
| ja | Alle uker | `/ukemeny/uker` | ok | ok | ok | ok |
| ja | Handleliste | `/handleliste` | ok | ok | ok | ok |
| ja | Hva kan jeg lage? | `/hva-kan-jeg-lage` | ok | ok | ok | ok |
| ja | Middagsforslag | `/middagsforslag` | ok | ok | ok | ok |
| ja | Statistikk | `/statistikk` | ok | ok | ok | ok |
| ja | Deling | `/delt` | ok | ok | ok | ok |
| ja | Nylig slettet | `/nylig-slettet` | ok | ok | ok | ok |
| ja | Eksport og import | `/sikkerhetskopi` | ok | ok | ok | ok |

## Funnet og rettet

Første kjøring fant ett brudd, på oppskriftssiden ved begge bredder og i begge fargemodi:

- **WCAG 2.5.3 Etikett i navn (`label-content-name-mismatch`, alvorlig).** Knappen «+ ½» ved porsjonsvelgeren hadde det skjulte navnet «Legg til en halv porsjon» eller «Fjern den halve porsjonen». Navnet inneholdt ikke teksten på knappen, så en som styrer med stemmen og sier «klikk pluss en halv», traff ikke knappen. Navnet byttet også med tilstanden, i tillegg til `aria-pressed`. Rettet: knappen har nå det faste navnet «+ ½ porsjon», og `aria-pressed` sier om den halve porsjonen er på.

## Det verktøyene ikke kan sjekke

Automatiske verktøy finner bare en del av WCAG-bruddene. Dette er dekket på andre måter, eller må sjekkes for hånd:

| Hva | Status |
| --- | --- |
| Hele kjerneflyten med tastatur, og synlig fokus | Testet automatisk i `kjerneflyt.spec.ts` (Tab gjennom porsjonsvelger og forslag, fokus synlig i lys og mørk modus). |
| Kontrast | Regnet ut for alle fargeparene i designsystemet (Story 7.3), og nå målt automatisk på hver side i lys og mørk modus av axe (regelen `color-contrast`). |
| Tilstand vises ikke bare med farge | Hjertet er fylt eller omriss, avkrysset rad har hake og gjennomstreking, og knapper har `aria-pressed` (sjekket i komponenttestene). |
| Skjermleser (VoiceOver på iPhone og Mac) | Ikke gjennomgått for hånd ennå. |
| 200 % tekststørrelse og 400 % zoom (320 px) | Ikke gjennomgått for hånd ennå. 360 px uten sidelengs rulling er testet automatisk. |
| Tidtakeren i kokemodus (lyd, vibrasjon, varsel) | Beskjeden kommer også som tekst og leses opp; lyden kan testes med «Test lyden». |

## Kjøre testen

```bash
npx playwright install chromium   # bare første gang
npx playwright test e2e/tilgjengelighet.spec.ts
```
