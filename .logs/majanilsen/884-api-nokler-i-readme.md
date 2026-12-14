# 884 – API-nøkler i README

**Dato:** 2026-12-14

## Oppgave
Sjekke at repoet stemmer med kravet fra faglærer: ingen API-nøkler skal lastes opp, men det skal dokumenteres hvilke nøkler som trengs for å kjøre appen lokalt, så faglærer kan lage sine egne og teste.

## Funn
- Ingen nøkler i repoet eller i git-historikken; `.env.local` er utelatt fra git.
- Appen bruker én nøkkel: `LLM_API_KEY` (Anthropic), til forslag og «Oversett til norsk». Alt annet virker uten.
- API-kallet følger Anthropic Messages API, og standardmodellen `claude-haiku-5-5` er en gyldig modell-ID. Kallet er ikke kjørt med en ekte nøkkel.
- Mangler: README beskrev nøkkelen bare under «Forslag», langt ned, og «Komme i gang» sa at ingen nøkkel trengs. `.env.example` nevnte ikke oversettelse.

## Endret
- Nytt avsnitt «API-nøkler» under «Komme i gang» i README: hvilken nøkkel, hvor den lages, hva den brukes til, hva som skjer uten, hvordan den legges i `.env.local`, standardmodell, hva som sendes og grensen på antall kall.
- `.env.example`: nøkkelen brukes også til oversettelse, og den er den eneste nøkkelen appen bruker.
