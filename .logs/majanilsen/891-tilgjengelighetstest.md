# 891 – Automatisk test av tilgjengelighet (Story 7.11)

## Oppgave
Punkt 1 fra sammenligningen med faglærerens repo (beergame): automatisk test av tilgjengelighet med axe.

## Plan
Legge axe-core inn i Playwright, måle alle sider i lys og mørk modus ved 360 og 1280 px, rette funn og skrive en rapport.

## Resultat
- 124 målinger av 31 sider og tilstander, alle uten brudd etter én retting.
- Rettet: knappen «+ ½» hadde et navn som ikke inneholdt teksten på knappen (WCAG 2.5.3). Nå heter den «+ ½ porsjon».
- Rapport i `docs/tilgjengelighet.md`.
- 173 filer og 3356 tester grønne, 66 e2e grønne.

## Åpne punkter
- Gå gjennom appen med VoiceOver og med 200 % tekst / 400 % zoom for hånd.
- Neste fra sammenligningen: klarhetssjekk, sprintstatus og retrospektiv for Epic 6 og 7.
