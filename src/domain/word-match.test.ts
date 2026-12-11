import { describe, expect, it } from "vitest";
import { gramsPerDl } from "./convert-units";
import { matchPantry } from "./pantry-match";
import { ingredientsForStep } from "./step-ingredients";
import type { RecipeLine } from "./types";
import {
  hasWordEndingWith,
  hasWordStartingWith,
  isCompoundEndingIn,
  isInflectionOf,
  normalizeText,
  splitWords,
  stemsWithoutEnding,
} from "./word-match";

describe("normalizeText", () => {
  it("gir små bokstaver, NFC og ett mellomrom", () => {
    expect(normalizeText("  HvetéMEL   og  ØL ")).toBe("hvetémel og øl".normalize("NFC"));
    expect(normalizeText("Æ Ø Å")).toBe("æ ø å");
  });
});

describe("splitWords", () => {
  it("deler på alt som ikke er bokstaver", () => {
    expect(splitWords("2 dl Melk, kokt (gjerne helmelk)")).toEqual([
      "dl",
      "melk",
      "kokt",
      "gjerne",
      "helmelk",
    ]);
  });

  it("tar med tall når digits er satt", () => {
    expect(splitWords("2 egg à 60 g", { digits: true })).toEqual(["2", "egg", "à", "60", "g"]);
  });

  it("gir en tom liste for tom tekst og bare tegn", () => {
    expect(splitWords("")).toEqual([]);
    expect(splitWords(" – , . ")).toEqual([]);
  });
});

describe("hasWordStartingWith og hasWordEndingWith", () => {
  it("finner stammen først i et ord, ikke inne i det", () => {
    expect(hasWordStartingWith("brun kjøttdeigen", "kjøttdeig")).toBe(true);
    expect(hasWordStartingWith("kjøttdeig", "kjøttdeig")).toBe(true);
    expect(hasWordStartingWith("svinekjøttdeig", "kjøttdeig")).toBe(false);
  });

  it("finner stammen sist i et ord, ikke foran en bokstav", () => {
    expect(hasWordEndingWith("sammalt hvetemel", "mel")).toBe(true);
    expect(hasWordEndingWith("mel, sukker", "mel")).toBe(true);
    expect(hasWordEndingWith("melet", "mel")).toBe(false);
  });

  it("tolker ikke tegn i stammen som regulære uttrykk", () => {
    expect(hasWordStartingWith("a.b", "a.b")).toBe(true);
    expect(hasWordStartingWith("axb", "a.b")).toBe(false);
    expect(hasWordEndingWith("(x)", "x)")).toBe(true);
  });
});

describe("isCompoundEndingIn", () => {
  it("krever at ordet er lengre enn delen og slutter på den", () => {
    expect(isCompoundEndingIn("hvetemel", "mel")).toBe(true);
    expect(isCompoundEndingIn("mel", "mel")).toBe(false);
    expect(isCompoundEndingIn("melis", "mel")).toBe(false);
  });

  it("respekterer minste lengde på delen", () => {
    expect(isCompoundEndingIn("hvetemel", "el", 3)).toBe(false);
    expect(isCompoundEndingIn("hvetemel", "mel", 3)).toBe(true);
  });
});

describe("isInflectionOf og stemsWithoutEnding", () => {
  it("kjenner bestemt form og flertall", () => {
    expect(isInflectionOf("melken", "melk")).toBe(true);
    expect(isInflectionOf("eggene", "egg")).toBe(true);
    expect(isInflectionOf("melk", "melk")).toBe(true);
    expect(isInflectionOf("melkesjokolade", "melk")).toBe(false);
  });

  it("gir ordet uten hver endelse det slutter på", () => {
    expect(stemsWithoutEnding("melet")).toEqual(["mel"]);
    expect(stemsWithoutEnding("melk")).toEqual([]);
  });
});

/**
 * Samme ord, ulike regler med vilje. Testen gjør forskjellene synlige: endrer noen en av
 * reglene, må de ta stilling til denne tabellen.
 */
describe("politikk per modul for «mel» og «hvetemel»", () => {
  const line = (name: string, position = 0): RecipeLine => ({
    id: position,
    position,
    original: name,
    name,
    quantity: null,
    unit: null,
    parseable: true,
    section: null,
  });

  it("dl og gram: «hvetemel» regnes om som mel, men «karamel» ikke", () => {
    expect(gramsPerDl("hvetemel")).toBe(gramsPerDl("mel"));
    expect(gramsPerDl("karamel")).toBeNull();
  });

  it("ingredienser per steg: «melet» og «mel» i steget viser til «hvetemel» i listen", () => {
    const lines = [line("hvetemel", 0), line("melk", 1)];
    expect(ingredientsForStep("Sikt melet.", lines).map((l) => l.name)).toEqual(["hvetemel"]);
    expect(ingredientsForStep("Rør inn mel.", lines).map((l) => l.name)).toEqual(["hvetemel"]);
  });

  it("Hva kan jeg lage?: «mel» hjemme passer til «hvetemel», men «melk» ikke til «kokosmelk»", () => {
    const recipes = [{ id: 1, title: "Vafler", ingredients: ["hvetemel", "kokosmelk"] }];
    const [match] = matchPantry(recipes, [{ name: "mel" }, { name: "melk" }]);
    expect(match.have).toEqual(["hvetemel"]);
    expect(match.missing).toEqual(["kokosmelk"]);
  });
});
