import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

/**
 * Sikkerhetshoder på alle svar (Story 7.1):
 * - siden kan ikke legges i en ramme på en annen side (klikkfangst),
 * - nettleseren gjetter ikke filtype, og andre sider får bare vite domenet ved klikk på en lenke,
 * - skjemaer kan bare sendes til appen selv, og `<base>` og innebygde programtillegg er sperret.
 * `script-src` er ikke satt: Next legger inn egne skript i siden.
 */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Ikke fortell hvilket rammeverk og hvilken versjon som kjører.
  poweredByHeader: false,
  experimental: {
    // Bilder kan være opptil 10 MB (PHOTO_MAX_BYTES, Story 7.5) og sikkerhetskopier 5 MB
    // (BACKUP_MAX_BYTES); standarden for Server Actions er 1 MB. Litt ekstra til resten av skjemaet.
    serverActions: { bodySizeLimit: "11mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  partialPrefetching: true,
  // Prosjektmappen er roten, så Next ikke leser en package-lock.json høyere opp (for eksempel i hjemmemappen).
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  // Siden het tidligere /samlingen; gamle bokmerker sendes videre.
  async redirects() {
    return [{ source: "/samlingen", destination: "/oppskrifter", permanent: false }];
  },
};

export default nextConfig;
