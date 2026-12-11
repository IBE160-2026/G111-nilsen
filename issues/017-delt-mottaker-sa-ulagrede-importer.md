# 017 – Den det deles med, kunne se eierens ulagrede importer og redigeringssiden

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-11, uavhengig gjennomgang (Story 7.13) |
| **Løst** | 2026-12-11 (Story 7.13) |
| **Område** | lagring (deling) |
| **Alvorlighet** | lav |

## Hva skjedde
Deling skal gi lesetilgang til samlingen. Men `canViewRecipe` ga også tilgang til eierens oppskrifter som var hentet og ikke lagret, og redigeringssiden ble vist (forhåndsutfylt) for en delt oppskrift. Ingenting kunne endres, fordi lagringen sjekket eierskap.

## Hvordan gjenskape
1. Ida deler samlingen med Per, og Per godtar.
2. Ida henter en oppskrift uten å lagre den.
3. Per åpner `/oppskrift/<id>` for den (id-ene er fortløpende) og ser den med «Delt av ida@…». Han kan også åpne `/oppskrift/<id>/rediger` for en av Idas lagrede oppskrifter.

## Årsak
Sjekken for delt lesing så på eier, men ikke på om oppskriften var lagret. Redigeringssiden brukte lesetilgangen i stedet for endringstilgangen. Funnet av en uavhengig gjennomgang (Story 7.13).

## Løsning / hva kan endres
`canViewRecipe` krever nå at oppskriften er lagret når tilgangen kommer fra en deling, og redigeringssiden krever `canAccessRecipe` og gir ellers 404.

## Lærdom / prompt
Hver side må bruke den tilgangen den trenger: lesing for visning, endring for redigering. Dekket av nye tester i `share-service.test.ts` og redigeringssidens `page.test.tsx`.
