# Spec 7.1 – Sikkerhetsgjennomgang

## Mål
Gå gjennom hele appen for sikkerhetsfeil før den får en offentlig adresse, rette det som er viktig, og dokumentere resten i `docs/sikkerhet.md`.

## Gjennomgått
Innlogging og økter, tilgangssjekk i alle Server Actions og repositorier (IDOR), deling, henting av sider (SSRF), XSS, CSRF, SQL, validering av input og sikkerhetskopi, hemmeligheter, avhengigheter (`npm audit`) og HTTP-hoder.

## Funn og tiltak

| # | Funn | Alvorlighet | Tiltak |
|---|---|---|---|
| 1 | `safeNextPath` slapp gjennom «/<tab>/evil.no», som nettleseren leser som «//evil.no» (åpen omdirigering) | middels | Rettet: avviser kontrolltegn, mellomrom og «\», og sjekker at stien peker til appen (issue 012) |
| 2 | Ingen grense for innloggingsforsøk eller nye kontoer (gjetting av passord, CPU med scrypt) | middels | Rettet: `rate-limit.ts` med grenser per e-post og per klient (issue 014) |
| 3 | Ingen sikkerhetshoder (klikkfangst, filtype-gjetting) og `X-Powered-By` | lav | Rettet i `next.config.ts` |
| 4 | Sikkerhetskopier over 1 MB stoppet på Next sin standardgrense, selv om appen lover 5 MB | middels (funksjon) | Rettet: `bodySizeLimit: "6mb"` (issue 013) |
| 5 | Kritisk `cross-spawn` og 7 moderate i utviklingsverktøy | lav (bare utvikling) | `npm audit fix`; 4 moderate i drizzle-kit står igjen |
| 6 | Ueide importer kan åpnes av alle via fortløpende id | lav | Dokumentert; bare offentlige oppskrifter, slettes etter 24 t |
| 7 | «Lag konto» og invitasjon avslører om e-post har konto | lav | Dokumentert (bevisst kompromiss) |
| 8 | Ingen grense for antall rader per bruker | lav | Dokumentert |

## Endringer
- `src/lib/account-input.ts`: strengere `safeNextPath`.
- `src/server/rate-limit.ts` (ny): teller i glidende vindu med tak på antall nøkler.
- `src/server/services/auth-service.ts`: `AUTH_LIMITS`, `too_many_attempts`; valgfri `source` (klient og tellere).
- `src/server/session.ts`: `currentClient()` fra `x-forwarded-for` / `x-real-ip`.
- `src/server/config.ts`: `clientRateLimit` (`AUTH_CLIENT_LIMIT=off` i e2e).
- `src/app/account-actions.ts`: sender klienten med; melding for skjemaet.
- `next.config.ts`: sikkerhetshoder, `poweredByHeader: false`, `bodySizeLimit`.
- `package-lock.json`: `npm audit fix` (bare eslint-verktøy).

## Tester
- `account-input.test.ts`: tab, linjeskift, NUL, mellomrom, «\», lang sti.
- `rate-limit.test.ts`: grense, vindu, clear, tak på nøkler.
- `auth-service.test.ts`: per e-post (også uten konto), nullstilling ved suksess, per klient, nye kontoer.
- `account-actions.test.ts`: melding ved for mange forsøk.
- `config.test.ts`, `src/next-config.test.ts`.
- E2E «Sikkerhet: …»: hodene finnes, og innlogging med `?neste=%2F%09%2Fevil.example` ender på forsiden.

## Review Triage Log
- Låsing per e-post kan brukes til å stenge en annen ute i et kvarter. Akseptert: kort vindu, og alternativet (ingen grense) er verre.
- `x-forwarded-for` kan forfalskes uten mellomtjener. Akseptert: grensen per e-post gjelder uansett; dokumentert i `docs/sikkerhet.md`.
- Grensen per klient er av i e2e (`AUTH_CLIENT_LIMIT=off`), siden testene logger inn ca. 60 ganger fra samme maskin; enhetstestene dekker den.
- `npm audit fix` fjernet `"gypfile": false` for better-sqlite3 i låsefila (se issue 004); `lockfile.test.ts` fanget det, og feltet er satt tilbake. Kjør alltid hele testpakken etter `npm audit fix`.
- E2E-testen for delte ingredienslister var ustabil på desktop (fant oppskriftens «Ingredienser» før redigeringssiden var lastet); venter nå på adressen `/rediger`.
- Streng `script-src` ble ikke innført (krever nonce per forespørsel i Next). Utsatt.
