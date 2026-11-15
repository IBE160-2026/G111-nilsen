# 904 – Norsk versjon i handleliste og ukemeny

## Oppgave
Handlelisten og ukemenyen brukte fortsatt de engelske ingrediensene etter at en oppskrift var oversatt.

## Plan
Bruke den aktive oversettelsen (hvis den passer) i `listShoppingRecipes`, og velge norsk tittel i ukemenyens spørringer.

## Resultat
- Handleliste og «Hva kan jeg lage?» bruker norske ingredienser og tittel når oversettelsen er slått på.
- Ukemeny (oppføringer, planlagte måltider, valgbare oppskrifter) viser norsk tittel via venstre-join mot `recipe_translations`.
- Ingen ny migrasjon. 163 filer og 3277 tester grønne, build grønn.

## Åpne punkter
- Ikke prøvd mot ekte språkmodell.
