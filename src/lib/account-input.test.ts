import { describe, expect, it } from "vitest";
import { isValidEmail, normalizeEmail, safeNextPath } from "./account-input";

describe("normalizeEmail og isValidEmail", () => {
  it("trimmer og gjør om til små bokstaver", () => {
    expect(normalizeEmail("  Maja@Eksempel.NO ")).toBe("maja@eksempel.no");
  });

  it.each(["maja@eksempel.no", "a.b+c@d.co"])("%s er gyldig", (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(["", "maja", "maja@", "@eksempel.no", "maja@eksempel", "ma ja@eksempel.no"])(
    "%j er ugyldig",
    (email) => {
      expect(isValidEmail(email)).toBe(false);
    },
  );

  it("avviser for lange adresser", () => {
    expect(isValidEmail(`${"a".repeat(250)}@b.no`)).toBe(false);
  });
});

describe("safeNextPath", () => {
  it.each([
    ["/oppskrifter", "/oppskrifter"],
    ["/oppskrift/4?x=1", "/oppskrift/4?x=1"],
    ["//evil.no", "/"],
    ["/\\evil.no", "/"],
    ["https://evil.no", "/"],
    ["oppskrifter", "/"],
    ["/a\nb", "/"],
    // Nettleseren fjerner tabulator og linjeskift, så disse ville blitt «//evil.no» (åpen omdirigering).
    ["/\t/evil.no", "/"],
    ["/\n/evil.no", "/"],
    ["/\t\\evil.no", "/"],
    // Punkt-segmenter som nettleseren gjør om til «//evil.no» (Story 7.13).
    ["/..//evil.no", "/"],
    ["/.//evil.no", "/"],
    ["/%2e%2e//evil.no", "/"],
    ["/a/..//evil.no", "/"],
    // Ufarlige punkt-segmenter gir stien nettleseren uansett ville gått til.
    ["/a/../oppskrifter", "/oppskrifter"],
    ["/\u0000/evil.no", "/"],
    ["/ /evil.no", "/"],
    ["/%2F/evil.no", "/%2F/evil.no"],
    ["/" + "a".repeat(2001), "/"],
    [undefined, "/"],
    [["/a", "/b"], "/"],
  ])("%j gir %j", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });
});
