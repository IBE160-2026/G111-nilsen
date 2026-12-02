import { describe, expect, it } from "vitest";
import {
  isIssueFileName,
  marker,
  parseIssueFile,
  planSync,
  readIssueFiles,
  type GitHubIssue,
} from "./sync-issues.mjs";

const REPO = "IBE160-2026/G111-nilsen";

const TEXT = `# 099 – En test

| | |
|---|---|
| **Status** | Løst |
| **Funnet** | 2026-12-02 |

## Hva skjedde
Noe gikk galt.
`;

describe("sync-issues (Story 7.2)", () => {
  it("tar bare med saksfiler, ikke README og malen", () => {
    expect(isIssueFileName("012-apen-omdirigering.md")).toBe(true);
    expect(isIssueFileName("README.md")).toBe(false);
    expect(isIssueFileName("_mal.md")).toBe(false);
  });

  it("leser tittel, innhold med lenke og markør, og status", () => {
    const issue = parseIssueFile("099-test.md", TEXT, REPO);
    expect(issue.title).toBe("099 – En test");
    expect(issue.closed).toBe(true);
    expect(issue.body.startsWith("| | |")).toBe(true);
    expect(issue.body).toContain("## Hva skjedde");
    expect(issue.body).toContain(`https://github.com/${REPO}/blob/main/issues/099-test.md`);
    expect(issue.body.endsWith(marker("099-test.md"))).toBe(true);
    expect(parseIssueFile("x.md", TEXT.replace("Løst", "Åpen"), REPO).closed).toBe(false);
    expect(parseIssueFile("x.md", TEXT.replace("Løst", "Løst (med vakt-test)"), REPO).closed).toBe(
      true,
    );
  });

  it("lager saker som mangler, og lar saker som stemmer være", () => {
    const issue = parseIssueFile("099-test.md", TEXT, REPO);
    expect(planSync([issue], [])).toEqual([{ kind: "create", issue }]);
    const same: GitHubIssue = { number: 5, title: issue.title, body: issue.body, state: "closed" };
    expect(planSync([issue], [same])).toEqual([]);
  });

  it("finner saken igjen på markøren selv om tittelen er endret, og retter tittel og status", () => {
    const issue = parseIssueFile("099-test.md", TEXT, REPO);
    const old: GitHubIssue = { number: 7, title: "Gammel tittel", body: issue.body, state: "open" };
    expect(planSync([issue], [old])).toEqual([
      { kind: "update", number: 7, issue, title: true, body: false, state: true },
    ]);
  });

  it("finner en sak uten markør på tittelen, og legger markøren til", () => {
    const issue = parseIssueFile("099-test.md", TEXT, REPO);
    const manual: GitHubIssue = {
      number: 3,
      title: issue.title,
      body: "laget for hånd",
      state: "closed",
    };
    expect(planSync([issue], [manual])).toEqual([
      { kind: "update", number: 3, issue, title: false, body: true, state: false },
    ]);
  });

  it("leser alle sakene i issues/, sortert på nummer", () => {
    const issues = readIssueFiles("issues", REPO);
    expect(issues.length).toBeGreaterThanOrEqual(14);
    expect(issues.map((issue) => issue.title.slice(0, 3))).toEqual(
      issues.map((issue) => issue.file.slice(0, 3)),
    );
    for (const issue of issues) expect(issue.title).toMatch(/^\d{3} – /);
  });
});
