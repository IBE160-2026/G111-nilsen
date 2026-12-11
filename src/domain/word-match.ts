/**
 * Felles ordmatching i domenet (Story 7.12, tiltak A5 fra retrospektiven for Epic 5).
 *
 * Før lå samme slags regler i fem moduler, hver med sin egen splitting og sine egne regulære
 * uttrykk: omregning mellom dl og gram (`convert-units`), ingredienser per steg
 * (`step-ingredients`), enkle forslag (`suggest-for-recipe`), forslag i stegene
 * (`apply-suggestions`) og «Hva kan jeg lage?» (`pantry-match`). Byggesteinene står nå her.
 * Hver modul bestemmer fortsatt sin egen politikk (hvilke ord som kan være siste del av et
 * sammensatt ord, minste lengde), men uttrykker den med de samme funksjonene, så forskjellene
 * er synlige i koden i stedet for gjemt i ulike uttrykk.
 *
 * Alle funksjonene er rene og kaster aldri.
 */

/** Små bokstaver (norsk), NFC og ett mellomrom mellom ordene. Brukes til søk og sammenligning. */
export function normalizeText(text: string): string {
  return text.normalize("NFC").toLocaleLowerCase("nb").replace(/\s+/g, " ").trim();
}

/**
 * Ordene i en tekst etter `normalizeText`: sammenhengende bokstaver, og tall også når
 * `digits` er satt («2 egg» gir `["2", "egg"]`). Tegnsetting og mellomrom skiller ord.
 */
export function splitWords(text: string, options: { digits?: boolean } = {}): string[] {
  const separator = options.digits ? /[^\p{L}\p{N}]+/u : /[^\p{L}]+/u;
  return normalizeText(text)
    .split(separator)
    .filter((word) => word !== "");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Om et ord i `text` begynner med `stem`: «kjøttdeigen» og «kjøttdeig» for «kjøttdeig», men ikke
 * «svinekjøttdeig». `text` bør være normalisert (`normalizeText`).
 */
export function hasWordStartingWith(text: string, stem: string): boolean {
  return new RegExp(`(?:^|[^\\p{L}])${escapeRegExp(stem)}`, "u").test(text);
}

/**
 * Om et ord i `text` slutter med `stem`: «hvetemel» og «mel» for «mel», men ikke «melet».
 * `text` bør være normalisert (`normalizeText`).
 */
export function hasWordEndingWith(text: string, stem: string): boolean {
  return new RegExp(`${escapeRegExp(stem)}(?![\\p{L}])`, "u").test(text);
}

/**
 * Om `word` er et sammensatt ord med `part` som siste del: «hvetemel» av «mel». Ordet må være
 * lengre enn delen, og delen minst `minPartLength` tegn lang.
 */
export function isCompoundEndingIn(word: string, part: string, minPartLength = 1): boolean {
  return part.length >= minPartLength && word.length > part.length && word.endsWith(part);
}

/** Endelser for bestemt form og flertall: «melken», «eggene», «løken», «tomater». */
export const INFLECTION_ENDINGS: ReadonlySet<string> = new Set([
  "",
  "en",
  "et",
  "a",
  "er",
  "ene",
  "ne",
  "e",
  "s",
]);

/** Om `word` er `base` med en av `INFLECTION_ENDINGS` (også uten endelse): «melken» av «melk». */
export function isInflectionOf(word: string, base: string): boolean {
  return word.startsWith(base) && INFLECTION_ENDINGS.has(word.slice(base.length));
}

/**
 * `word` uten bøyningsendelse, én gang for hver endelse det slutter på (ikke den tomme):
 * «melet» gir `["mel"]`, «eggene» gir `["eggen", "egg", "eggen"]`. Brukes når et bøyd ord i én
 * tekst skal finnes som siste del av et sammensatt ord i en annen («melet» i steget for
 * «hvetemel» i listen).
 */
export function stemsWithoutEnding(word: string): string[] {
  const stems: string[] = [];
  for (const ending of INFLECTION_ENDINGS) {
    if (ending !== "" && word.endsWith(ending))
      stems.push(word.slice(0, word.length - ending.length));
  }
  return stems;
}
