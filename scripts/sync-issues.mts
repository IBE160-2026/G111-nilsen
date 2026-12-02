/**
 * Speiler sakene i `issues/` som GitHub-issues. Kjøres av `.github/workflows/issues.yml` ved push
 * til main (Story 7.2).
 *
 * Fila i `issues/` er fasit: tittel og innhold kopieres til GitHub-saken, og saken er lukket når
 * status er «Løst» og åpen ellers. Hver sak får en skjult markør (`<!-- issue-file: … -->`), så den
 * finnes igjen ved neste kjøring og ikke lages to ganger. Skriptet er trygt å kjøre flere ganger.
 *
 * Kjøres med `node --experimental-strip-types scripts/sync-issues.mts`. Trenger `GITHUB_TOKEN` og
 * `GITHUB_REPOSITORY` (`eier/repo`); med `DRY_RUN=1` skrives bare planen ut.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Én sak fra `issues/`. */
export type IssueFile = {
  file: string;
  title: string;
  body: string;
  closed: boolean;
};

/** En sak slik GitHub har den (bare feltene vi bruker). */
export type GitHubIssue = {
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
};

export type SyncAction =
  | { kind: "create"; issue: IssueFile }
  | {
      kind: "update";
      number: number;
      issue: IssueFile;
      title: boolean;
      body: boolean;
      state: boolean;
    };

/** Filnavn som er saker: `NNN-noe.md` (ikke `README.md` og `_mal.md`). */
export function isIssueFileName(name: string): boolean {
  return /^\d{3}-.+\.md$/.test(name);
}

export function marker(file: string): string {
  return `<!-- issue-file: ${file} -->`;
}

/**
 * Leser én sak: tittelen er første linje uten «# », innholdet er resten, og saken er lukket når
 * raden **Status** begynner med «Løst».
 */
export function parseIssueFile(file: string, text: string, repository: string): IssueFile {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const first = lines.findIndex((line) => line.trim() !== "");
  const heading = first === -1 ? "" : lines[first];
  const title = heading.replace(/^#\s+/, "").trim() || file.replace(/\.md$/, "");
  const rest = lines
    .slice(first + 1)
    .join("\n")
    .trim();
  const status = /^\|\s*\*\*Status\*\*\s*\|\s*([^|]*)\|/m.exec(text)?.[1]?.trim() ?? "";
  const source = `https://github.com/${repository}/blob/main/issues/${encodeURIComponent(file)}`;
  const body = [
    rest,
    "",
    "---",
    `Speiler [\`issues/${file}\`](${source}). Endringer gjøres i fila; denne saken oppdateres automatisk ved push til main.`,
    marker(file),
  ].join("\n");
  return { file, title, body, closed: status.toLowerCase().startsWith("løst") };
}

/** Finner GitHub-saken for en fil: på markøren, ellers på tittelen. */
export function findExisting(
  issue: IssueFile,
  existing: readonly GitHubIssue[],
): GitHubIssue | null {
  return (
    existing.find((candidate) => candidate.body?.includes(marker(issue.file))) ??
    existing.find((candidate) => candidate.title === issue.title) ??
    null
  );
}

/** Hva som må gjøres for at GitHub skal stemme med `issues/`. Saker som allerede stemmer, hoppes over. */
export function planSync(
  issues: readonly IssueFile[],
  existing: readonly GitHubIssue[],
): SyncAction[] {
  const actions: SyncAction[] = [];
  for (const issue of issues) {
    const match = findExisting(issue, existing);
    if (match === null) {
      actions.push({ kind: "create", issue });
      continue;
    }
    const title = match.title !== issue.title;
    const body = (match.body ?? "").trim() !== issue.body.trim();
    const state = (match.state === "closed") !== issue.closed;
    if (title || body || state) {
      actions.push({ kind: "update", number: match.number, issue, title, body, state });
    }
  }
  return actions;
}

/** Leser alle saker i mappen, sortert på nummer. */
export function readIssueFiles(directory: string, repository: string): IssueFile[] {
  return readdirSync(directory)
    .filter(isIssueFileName)
    .sort()
    .map((file) => parseIssueFile(file, readFileSync(join(directory, file), "utf8"), repository));
}

async function github(path: string, token: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error(`${init.method ?? "GET"} ${path}: ${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? null : response.json();
}

async function listIssues(repository: string, token: string): Promise<GitHubIssue[]> {
  const all: GitHubIssue[] = [];
  for (let page = 1; ; page += 1) {
    const batch = (await github(
      `/repos/${repository}/issues?state=all&per_page=100&page=${page}`,
      token,
    )) as (GitHubIssue & { pull_request?: unknown })[];
    // Listen inneholder også pull requests; de hoppes over.
    all.push(...batch.filter((item) => item.pull_request === undefined));
    if (batch.length < 100) return all;
  }
}

async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN ?? "";
  const repository = process.env.GITHUB_REPOSITORY ?? "";
  const dryRun = process.env.DRY_RUN === "1";
  if (!repository) throw new Error("GITHUB_REPOSITORY mangler (eier/repo).");

  const files = readIssueFiles("issues", repository);
  const existing = dryRun && !token ? [] : await listIssues(repository, token);
  const actions = planSync(files, existing);
  console.log(`${files.length} saker i issues/, ${actions.length} endringer på GitHub.`);

  for (const action of actions) {
    const { issue } = action;
    if (action.kind === "create") {
      console.log(`Lager: ${issue.title}${issue.closed ? " (lukkes)" : ""}`);
      if (dryRun) continue;
      const created = (await github(`/repos/${repository}/issues`, token, {
        method: "POST",
        body: JSON.stringify({ title: issue.title, body: issue.body }),
      })) as GitHubIssue;
      if (issue.closed) {
        await github(`/repos/${repository}/issues/${created.number}`, token, {
          method: "PATCH",
          body: JSON.stringify({ state: "closed", state_reason: "completed" }),
        });
      }
    } else {
      const changes = [action.title && "tittel", action.body && "innhold", action.state && "status"]
        .filter(Boolean)
        .join(", ");
      console.log(`Oppdaterer #${action.number} (${changes}): ${issue.title}`);
      if (dryRun) continue;
      await github(`/repos/${repository}/issues/${action.number}`, token, {
        method: "PATCH",
        body: JSON.stringify({
          title: issue.title,
          body: issue.body,
          state: issue.closed ? "closed" : "open",
          ...(action.state ? { state_reason: issue.closed ? "completed" : "reopened" } : {}),
        }),
      });
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
