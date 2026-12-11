import type { RecipeLine } from "./types";
import { isCompoundEndingIn, isInflectionOf, splitWords, stemsWithoutEnding } from "./word-match";

/** Småord og tilberedningsord i ingrediensnavn som ikke skal telle som treff alene. */
const SKIP_WORDS: ReadonlySet<string> = new Set([
  "til",
  "av",
  "fra",
  "med",
  "uten",
  "gjerne",
  "evt",
  "litt",
  "ferske",
  "fersk",
  "finhakket",
  "hakket",
  "revet",
  "skåret",
  "smeltet",
  "myke",
  "mykt",
  "tørket",
  "hele",
  "store",
  "små",
  "stor",
  "liten",
  "vanlig",
  "frisk",
  "malt",
  "kokt",
  "rå",
  "stekt",
  "til",
  "steking",
  "pensling",
  "servering",
  "garnityr",
  "smaksetting",
  "and",
  "the",
  "of",
  "for",
]);

/** Ordene i ingrediensnavnet som kan gjenkjennes i en steg-tekst. */
function keywords(line: RecipeLine): string[] {
  return splitWords(line.name || line.original).filter((w) => w.length >= 3 && !SKIP_WORDS.has(w));
}

/**
 * Om `word` fra steg-teksten viser til `keyword` fra ingrediensnavnet: samme ord bøyd («melken»
 * for «melk»), eller del av en sammensetning den ene eller andre veien («mel» eller «melet» i
 * steget for «hvetemel» i listen, «hvetemelet» for «mel»). Deler under 3 tegn teller ikke.
 */
function wordMatches(keyword: string, word: string): boolean {
  return (
    isInflectionOf(word, keyword) ||
    isCompoundEndingIn(keyword, word, 3) ||
    stemsWithoutEnding(word).some((stem) => isCompoundEndingIn(keyword, stem, 3)) ||
    isCompoundEndingIn(word, keyword, 3)
  );
}

/**
 * Ingredienslinjene som nevnes i en steg-tekst (Story 5.6), i ingredienslistens rekkefølge.
 * Et treff er at et ord fra ingrediensnavnet står i teksten, i bestemt form eller flertall
 * («melken» for «melk»), eller som del av en sammensetning («mel» for «hvetemel»). Det er en
 * enkel regel uten ordliste: den kan overse en ingrediens, og viser en ingrediens uten treff
 * aldri. Ren funksjon; kaster aldri.
 */
export function ingredientsForStep(stepText: string, lines: readonly RecipeLine[]): RecipeLine[] {
  const stepWords = splitWords(stepText);
  if (stepWords.length === 0) return [];
  return [...lines]
    .sort((a, b) => a.position - b.position)
    .filter((line) =>
      keywords(line).some((keyword) => stepWords.some((word) => wordMatches(keyword, word))),
    );
}
