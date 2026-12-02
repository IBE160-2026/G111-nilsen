# 902 – Sakene i issues-mappen som GitHub-issues (Story 7.2)

## Oppgave
Maja ønsket at sakene i `issues/` også skal ligge under «Issues» på GitHub.

## Plan
KI-økten har ikke GitHub-tilgang, så en GitHub Action gjør jobben: den speiler mappen ved hver push og lukker saker som er «Løst».

## Resultat
- `scripts/sync-issues.mts` og `.github/workflows/issues.yml`. Tørrkjøring: 14 saker lages og lukkes.
- 166 filer og 3306 tester grønne.

## Åpne punkter
- Sjekk under «Actions» at første kjøring gikk grønt etter push; ved 403 må skrivetilgang for arbeidsflyter slås på i repoets innstillinger.
