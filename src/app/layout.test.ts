import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");

describe("rotlayout", () => {
  it('setter språket til norsk bokmål (<html lang="nb">)', () => {
    expect(layout).toMatch(/<html lang="nb"[\s>]/);
  });

  it("laster skriftene fra src/fonts på <html> (Story 7.3)", () => {
    expect(layout).toContain("youngSerif.variable");
    expect(layout).toContain("inter.variable");
  });
});
