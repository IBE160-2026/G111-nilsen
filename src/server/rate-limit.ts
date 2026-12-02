import "server-only";

/**
 * Teller hendelser per nøkkel i et glidende tidsvindu (Story 7.1), for eksempel mislykkede
 * innlogginger per e-post. Ligger i minnet i én prosess: appen kjører som én server med SQLite,
 * og en omstart nullstiller tellingen. Antall nøkler er begrenset, så minnet ikke kan fylles opp;
 * når grensen nås, glemmes nøkkelen som ble brukt for lengst siden.
 */
export type RateLimiter = {
  /** Hvor mange hendelser nøkkelen har innenfor vinduet. */
  count(key: string, now: number): number;
  /** Om nøkkelen har nådd grensen. */
  limited(key: string, now: number): boolean;
  /** Registrerer én hendelse. */
  add(key: string, now: number): void;
  /** Glemmer nøkkelen (for eksempel etter en vellykket innlogging). */
  clear(key: string): void;
};

export type RateLimitOptions = { max: number; windowMs: number; maxKeys?: number };

export function createRateLimiter({
  max,
  windowMs,
  maxKeys = 10_000,
}: RateLimitOptions): RateLimiter {
  // Map beholder innsettingsrekkefølgen: den første nøkkelen er den som ble brukt for lengst siden.
  const events = new Map<string, number[]>();

  function recent(key: string, now: number): number[] {
    const times = events.get(key);
    if (!times) return [];
    const kept = times.filter((time) => now - time < windowMs);
    if (kept.length === 0) events.delete(key);
    else events.set(key, kept);
    return kept;
  }

  return {
    count: (key, now) => recent(key, now).length,
    limited: (key, now) => recent(key, now).length >= max,
    add(key, now) {
      const times = recent(key, now);
      events.delete(key);
      events.set(key, [...times, now].slice(-max));
      while (events.size > maxKeys) {
        const oldest = events.keys().next().value;
        if (oldest === undefined) break;
        events.delete(oldest);
      }
    },
    clear(key) {
      events.delete(key);
    },
  };
}
