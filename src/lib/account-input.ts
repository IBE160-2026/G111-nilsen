/** Grenser for kontoer (Story 5.13). */
export const ACCOUNT_LIMITS = {
  emailMaxLength: 254,
  passwordMinLength: 8,
  passwordMaxLength: 200,
} as const;

/** Trimmer og gjør e-posten om til små bokstaver, så «Maja@Eksempel.no » og «maja@eksempel.no» er like. */
export function normalizeEmail(email: string): string {
  return email.normalize("NFC").trim().toLowerCase();
}

/** Enkel sjekk: noe@noe.noe, uten mellomrom, innenfor lengden. */
export function isValidEmail(email: string): boolean {
  return email.length <= ACCOUNT_LIMITS.emailMaxLength && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** En tenkt adresse for appen, bare brukt til å sjekke at en sti blir værende her. */
const APP_ORIGIN = "https://recipemate.invalid";

/**
 * Hvor brukeren sendes etter innlogging. Bare stier i appen («/oppskrifter»), aldri en annen side
 * («//evil.no», «https://…»). Nettleseren fjerner tabulator og linjeskift i adresser og leser «\»
 * som «/», så «/<tab>/evil.no» ville blitt «//evil.no»: alle kontrolltegn, mellomrom og «\»
 * avvises, og stien må fortsatt peke til appen når den leses som en adresse. Punkt-segmenter
 * («/..//evil.no», «/%2e%2e//evil.no») ville også blitt «//evil.no» (Story 7.13): derfor
 * returneres stien slik nettleseren selv vil lese den, og den avvises hvis den da begynner med
 * «//». Alt annet gir forsiden.
 */
export function safeNextPath(next: unknown): string {
  if (typeof next !== "string" || next.length > 2000) return "/";
  if (!next.startsWith("/") || next.startsWith("//")) return "/";
  if (/[\u0000-\u0020\u007f\\]/.test(next)) return "/";
  let url: URL;
  try {
    url = new URL(next, APP_ORIGIN);
  } catch {
    return "/";
  }
  if (url.origin !== APP_ORIGIN) return "/";
  const path = `${url.pathname}${url.search}${url.hash}`;
  if (!path.startsWith("/") || path.startsWith("//")) return "/";
  return path;
}
