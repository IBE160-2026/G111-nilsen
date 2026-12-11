/**
 * Klientens adresse ut fra headerne (Story 7.1, 7.13): den bakerste adressen i
 * `x-forwarded-for`, ellers `x-real-ip`, ellers «ukjent». Høyst 100 tegn. Ren funksjon.
 */
export function clientAddress(forwardedFor: string | null, realIp: string | null): string {
  const forwarded = forwardedFor?.split(",").at(-1)?.trim();
  const client = forwarded || realIp?.trim() || "ukjent";
  return client.slice(0, 100);
}
