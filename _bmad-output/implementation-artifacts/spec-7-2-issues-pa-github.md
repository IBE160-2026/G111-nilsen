# Spec 7.2 – Sakene i issues-mappen som GitHub-issues

## Mål
Hver fil i `issues/` (unntatt `README.md` og `_mal.md`) skal finnes som en issue på GitHub, med samme tittel og innhold, og være lukket når status er «Løst».

## Løsning
- `scripts/sync-issues.mts`: leser sakene, henter alle issues fra GitHub (REST, `state=all`, uten pull requests), og lager eller oppdaterer. Hver sak får en skjult markør `<!-- issue-file: … -->` og en lenke til fila, så den finnes igjen og ikke lages to ganger. Finnes en sak uten markør med samme tittel, brukes den.
- `.github/workflows/issues.yml`: kjører skriptet ved push til main som endrer `issues/`, skriptet eller arbeidsflyten, og for hånd (`workflow_dispatch`). Bruker repoets innebygde `GITHUB_TOKEN` med `issues: write`; ingen hemmeligheter.
- Kjøres med `node --experimental-strip-types` (ingen `npm ci`), og `DRY_RUN=1` skriver bare planen.

## Hvorfor en arbeidsflyt
KI-økten har ikke tilgang til GitHub, og Mac-skallet når ikke GitHub. En arbeidsflyt gjør jobben på GitHub selv, og holder sakene oppdatert fremover uten manuelt arbeid.

## Tester
`scripts/sync-issues.test.mts`: filnavn, tittel/innhold/status (også «Løst (med vakt-test)»), plan for ny sak, uendret sak, endret tittel og status, sak uten markør, og at alle filene i `issues/` leses. Tørrkjøring lokalt: 14 saker, alle lages og lukkes.

## Review Triage Log
- Fila er fasit; redigering av sakene på GitHub blir overskrevet. Dokumentert i `issues/README.md`.
- Saker slettes aldri automatisk, selv om en fil fjernes (mappen sletter ikke lukkede saker).
- Hvis organisasjonen har sperret skrivetilgang for arbeidsflyter, feiler kjøringen med 403; da må tillatelsen slås på under Settings → Actions.
