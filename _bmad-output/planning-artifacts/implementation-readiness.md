# Klarhetssjekk (implementation readiness): RecipeMate

**Dato:** 11. desember 2026
**Metode:** BMAD sprint-planning, «readiness gate» (`.claude/skills/bmad-sprint-planning/references/readiness-gate.md`)
**Resultat:** PASS etter retting. Første gjennomgang ga CONCERNS: alt som var forpliktet, var bygget, men planleggingsdokumentene hang etter Epic 6 og 7. Alle fem funnene ble rettet samme dag (se «Funn»).

## Gjort i etterkant

BMAD-metoden har en klarhetssjekk før bygging begynner. Den ble ikke gjort for RecipeMate. Epic 1–4 ble planlagt før bygging, men Epic 5 og 6 ble skrevet inn i planen underveis (`sprint-change-proposal-2026-11-10.md`, retrospektiven for Epic 5). Denne sjekken er derfor gjort etter at alle sju epics er bygget. Den svarer på det samme spørsmålet: kan hvert krav spores til en story og en test, og kan hver story spores tilbake til et krav? Den kan ikke vise at planen var klar før byggingen.

## Dokumentene som finnes

| Dokument | Sist oppdatert | Status |
|---|---|---|
| `product-brief.md` | 2026-12-11 | Versjon 3, alle funksjoner |
| `prds/prd-RecipeMate-2026-11-04/prd.md` | 2026-12-11 | `active`; FR-1–FR-38, FR-42–FR-46, kandidatene FR-39 og FR-41 og «ikke nå» FR-40; NFR-1–NFR-9 |
| `architecture/architecture-RecipeMate-2026-11-04/ARCHITECTURE-SPINE.md` | 2026-12-11 | `draft`; AD-1–AD-16 |
| `ux-designs/ux-RecipeMate-2026-11-04/DESIGN.md` | 2026-12-09 | Nytt designsystem (Story 7.3) |
| `ux-designs/ux-RecipeMate-2026-11-04/EXPERIENCE.md` | 2026-12-11 | Etter designrunden |
| `epics.md` | 2026-12-11 | Epic 1–7, 81 story-overskrifter |
| `implementation-artifacts/spec-*.md` | løpende | 84 specer og én rettelse (`spec-gh-005`) |
| `implementation-artifacts/sprint-status.yaml` | 2026-12-11 | Laget i etterkant; godkjent av `sprint_plan.py validate` |

## Sporbarhet: krav til story og test

«Storier» viser specene som bygger kravet. «Ende-til-ende» viser testen i `e2e/kjerneflyt.spec.ts` som dekker kravet; «–» betyr at kravet bare er dekket av enhets- og komponenttester (se «Tester» i specene).

| Krav | Kort | Storier | Ende-til-ende |
|---|---|---|---|
| FR-1 | Importere fra lenke | 2.1, 2.2 | UJ-1 |
| FR-2 | Feilmelding når import feiler | 2.3 | UJ-2 (oversiktsside) |
| FR-3 | Porsjonsantall som mangler | 2.4, 6.33b | Kake uten porsjoner |
| FR-4 | Legge inn selv | 1.4, 6.32b–6.34b | Delelister, kake med utbytte |
| FR-5, FR-6 | Fast format, utolkbare linjer | 1.5, 6.28b–6.29b, 6.35b | UJ-1 |
| FR-7, FR-8, FR-9 | Porsjonsvalg, skalering, tolking | 1.2, 1.3, 1.5 | UJ-1, UJ-3 |
| FR-10, FR-11, FR-12 | Forslag, ta i bruk, uten nøkkel | 4.1, 4.2, 4.3 | UJ-2 |
| FR-13 | Lagre og slette | 3.2 | UJ-1, slettet oppskrift |
| FR-14 | Mapper | 3.3, 6.30b | UJ-1, angre mappe |
| FR-15 | Favoritter | 3.4 | UJ-1, UJ-3 |
| FR-16 | Finne igjen | 3.1 | UJ-3 |
| FR-17 | Avkrysning | 1.6 | – |
| FR-18 | Redigere | 3.5 | Egen variant |
| FR-19 | Halve porsjoner og glidebryter | 5.1, 5.3 | Søk, halv porsjon og kokemodus |
| FR-20 | Søk og filtrering | 5.2 | Søk; merkelapper |
| FR-21 | Kokemodus | 5.4, 5.6 | Søk, halv porsjon og kokemodus |
| FR-22 | Velge mål | 5.5, 5.9 | – |
| FR-23 | Handleliste | 5.7, 6.4f, 6.4g | Handleliste fra lagret oppskrift |
| FR-24 | Har hjemme | 5.8, 6.4b | Handleliste; Hva kan jeg lage? |
| FR-25, FR-26 | Forslag uten nøkkel og i oppskriften | 5.10, 5.11, 5.12 | UJ-2 |
| FR-27 | Kontoer | 5.13 | Innlogging |
| FR-28 | Forslag i ingredienslisten | 6.1 | UJ-2 |
| FR-29 | Tid | 6.2 | – |
| FR-30 | Notater, «passer til», sist laget | 6.3, 6.6b, 6.21b | Statistikk (Laget i dag) |
| FR-31 | Ukemeny | 6.4, 6.4c, 6.4d | Ukemeny og handleliste |
| FR-32 | Tidtaker | 6.5 | Tidtaker i kokemodus |
| FR-33 | Utskrift | 6.6 | – |
| FR-34 | Organisering | 6.7, 6.8, 6.9, 6.10, 6.11 | Merkelapper, stjerner, sortering, variant, slettet |
| FR-35 | Finne noe å lage | 6.12, 6.13, 6.26b, 6.27b | Hva kan jeg lage?, middagsforslag |
| FR-36 | Import og eksport | 6.14, 6.15 | Lim inn tekst; eksport og import |
| FR-37 | Mobil | 6.16, 6.17 | Installerbar app; handleliste uten nett |
| FR-38 | Deling | 6.19 | Dele samlingen |
| FR-43 | Forside | 6.4e, 6.18b, 6.31b | Forsiden har snarveier |
| FR-42 | Delt handleliste (bygget 2026-12-11) | 7.14 | Delt handleliste |
| FR-44 | Statistikk (lagt til 2026-12-11) | 6.20b, 6.21b, 6.22b | Statistikk viser hva som er laget oftest |
| FR-45 | Oversettelse (lagt til 2026-12-11) | 6.36b, 6.37b | Engelsk oppskrift får «Oversett til norsk» |
| FR-46 | Egne bilder (lagt til 2026-12-11) | 7.5, 7.6 | Eget bilde kan lastes opp og er privat |
| NFR-1 | Kjørbarhet | 1.1, 4.4 | CI (`ci.yml`) |
| NFR-2 | Testbarhet | 2.1, 4.4 | Alle bruker lagrede testsider |
| NFR-3 | Ytelse | 2.2 | – |
| NFR-4 | Sikkerhet | 2.2, 5.13, 7.1 | Sikkerhet; innlogging |
| NFR-5 | Tilgjengelighet og design | 1.1, 7.3–7.11 | Tastatur; `tilgjengelighet.spec.ts` |
| NFR-6 | Språk | alle | Alle |
| NFR-7 | Personvern og opphavsrett | 2.1, 5.13, 7.5 | Eget bilde er privat |
| NFR-8 | Grenser for språkmodellen | 4.3, 6.36b | – |
| NFR-9 | Lagring i nettleseren | 6.17 | Handleliste uten nett |

Kandidatene FR-39 (glemt passord) og FR-41 (offentlig lenke), og FR-40 (stemmestyring, «ikke nå»), har ingen story. FR-42 var kandidat da sjekken ble gjort, og ble bygget samme dag i Story 7.14. Det stemmer med PRD-en.

## Storier uten krav

Ved første gjennomgang hadde statistikk (6.20b, 6.22b), oversettelse (6.36b, 6.37b) og egne bilder (7.5, 7.6) ingen krav. De dekkes nå av FR-44, FR-45 og FR-46. Det som står igjen uten produktkrav, er i orden:

| Storier | Hva | Vurdering |
|---|---|---|
| 7.2 | Issues speilet på GitHub | Prosess, ikke produktkrav |
| gh-005 | Rettelse: enhet klistret på navnet | Feilretting under FR-9 |

## Funn

| # | Alvor | Funn | Hvor | Rettet 2026-12-11 |
|---|---|---|---|---|
| R1 | Middels | Tre funksjoner er bygget uten krav i PRD-en: statistikk, oversettelse og egne bilder. | `prd.md` (2026-11-12) | FR-44–FR-46 i PRD §4.8, og NFR-4, NFR-7 og NFR-8 utvidet |
| R2 | Middels | Arkitekturen mangler beslutninger fra Epic 6–7: oversettelse, egne bilder, grense for innloggingsforsøk og sikkerhetshoder. | `ARCHITECTURE-SPINE.md` (2026-11-10) | AD-13–AD-16 og nytt kart i arkitekturen; deling lagt til i AD-12 |
| R3 | Lav | `EXPERIENCE.md` beskriver grensesnittet før designrunden. | `EXPERIENCE.md` (2026-11-10) | Skjermene, verktøylinjen, bilder og rekkefølgen på oppskriften oppdatert |
| R4 | Lav | Fem specer har ingen egen overskrift i `epics.md` (6.4g, 6.26b, 6.27b, 6.28b, 6.35b). Epiclista sier «FR-28 til FR-39» for Epic 6 (FR-39 er ikke bygget, FR-43 mangler) og «Design (planlagt)» for Epic 7. | `epics.md` linje 135 og 137 | Overskrifter for 6.26b–6.28b og 6.35b lagt inn, 6.4g gjort til ekte overskrift, kravlistene rettet, Epic 7 har fått navnet «Sikkerhet, design og tilgjengelighet» |
| R5 | Lav | UX-DR2 og UX-DR3 i `epics.md` beskriver den gamle designen (Georgia, «Samlingen» i menyen). Designsystemet i 7.3 har erstattet dem. | `epics.md`, «UX-designkrav» | Merket som erstattet |

Ingen funn hindret bygging. Etter rettingen har hvert bygget krav minst én story, hver story (unntatt prosess og feilretting) har et krav, og hver story har spec, tester og commit. Kravene FR-44–FR-46 er skrevet etter at funksjonene var bygget; det står også i PRD-en.
