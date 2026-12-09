import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("skrifter (Story 7.3)", () => {
  it("skriftfilene og lisensene ligger i repoet, så bygget ikke trenger nett", () => {
    for (const file of [
      "young-serif-latin-400.woff2",
      "inter-latin-variable.woff2",
      "LICENSE-YoungSerif.txt",
      "LICENSE-Inter.txt",
    ]) {
      expect(existsSync(join(root, "src/fonts", file)), file).toBe(true);
    }
  });

  it("bruker next/font/local, ikke Google Fonts over nett", () => {
    const fonts = readFileSync(join(root, "src/app/fonts.ts"), "utf8");
    expect(fonts).toContain('from "next/font/local"');
    expect(fonts).not.toContain("next/font/google");
  });

  it("tokens.css bruker skriftene i --font-serif og --font-sans", () => {
    const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
    expect(tokens).toMatch(/--font-serif: var\(--font-young-serif/);
    expect(tokens).toMatch(/--font-sans:\s+var\(--font-inter/);
  });
});
