# Spec 6.37b – Norsk i handleliste og ukemeny

## Mål
Når en oppskrifts norske versjon er slått på og passer, bruker handlelisten og «Hva kan jeg lage?» de norske ingrediensene og tittelen, og ukemenyen den norske tittelen.

## Endringer
- `listShoppingRecipes`: `applyTranslation` før `withAppliedSuggestions` når `translation.active && translationFits`.
- `meal-plan-repository`: `shownTitle` = `coalesce(case when active then translation.title end, recipes.title)` med left join, i `listEntries`, `listPlannedMeals`, `listPlannableRecipes`.

## Tester
- recipe-service.test: på/av gir norsk/original.
- meal-plan-repository.test: tittel følger `active`.

## Review Triage Log
- Passer ikke oversettelsen lenger, brukes originalen (`translationFits`). Ingen funn.
