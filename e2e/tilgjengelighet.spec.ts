import { mkdirSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Automatisk test av tilgjengelighet (Story 7.11, NFR om WCAG 2.1 AA): axe-core kjøres på alle
 * sidene i appen, i lys og mørk modus, ved 360 og 1280 px (de to prosjektene i
 * playwright.config.ts). I tillegg sjekkes det at ingen side ruller sidelengs.
 *
 * Testen lager sin egen konto og sine egne data, så den ikke avhenger av kjerneflyt-testene.
 * Hver side åpnes med `page.goto`, så ingen skjult forrige side (Next Activity) er med i målingen.
 * Resultatet skrives til `.e2e/tilgjengelighet-<prosjekt>.json`, som rapporten i
 * `docs/tilgjengelighet.md` bygger på.
 */

/** WCAG 2.0 og 2.1, nivå A og AA. */
const WCAG_21_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SCHEMES = ["light", "dark"] as const;
const PASSWORD = "a11y-passord-123";

type Surface = {
  name: string;
  path: string;
  /** Det som må gjøres etter at siden er åpnet, for eksempel å åpne en meny eller dialog. */
  prepare?: (page: Page) => Promise<void>;
};

type Result = {
  surface: string;
  path: string;
  scheme: (typeof SCHEMES)[number];
  violations: { id: string; impact: string | null; help: string; nodes: string[] }[];
  sideways: boolean;
};

function field(page: Page, label: string) {
  return page.getByLabel(label, { exact: true }).filter({ visible: true });
}

async function createAccount(page: Page, email: string) {
  await page.goto("/ny-konto");
  await field(page, "E-post").fill(email);
  await field(page, "Passord").fill(PASSWORD);
  await page.getByRole("button", { name: "Lag konto" }).click();
  await expect(page.getByRole("button", { name: "Logg ut" })).toBeVisible();
}

/** En lagret oppskrift i en mappe, med favoritt, vurdering, merkelapp og «Laget i dag», lagt på
 * mandag i ukemenyen, og noe i «Har hjemme». Gir ikke-tomme sider å måle. */
async function seed(page: Page): Promise<{ recipePath: string; folderPath: string }> {
  await page.goto("/importer");
  await page
    .getByLabel("Lenke til oppskriften")
    .fill("https://www.godt.no/oppskrifter/pannekaker-og-vafler/155/amerikanske-pannekaker");
  await page.getByRole("button", { name: "Hent oppskrift" }).click();
  await page.waitForURL(/\/oppskrift\/\d+$/, { timeout: 20_000 });
  const recipePath = new URL(page.url()).pathname;

  await page.getByRole("button", { name: "Få forslag" }).click();
  await page
    .getByRole("button", { name: /^Ta i bruk/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Dine valgte forslag" })).toBeVisible();

  await page.getByRole("button", { name: "Lagre", exact: true }).click();
  await page.getByRole("button", { name: "Lagre i mappe" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Ny mappe").check();
  await dialog.getByLabel("Navn på ny mappe").fill("Helg");
  await dialog.getByRole("button", { name: "Lagre", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page
    .getByRole("button", { name: /^Favoritt:/ })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByRole("button", { name: "5 av 5 stjerner" }).click();
  await page.getByLabel("Ny merkelapp").fill("frokost");
  await page.getByRole("button", { name: "Legg til", exact: true }).click();
  await expect(page.getByRole("button", { name: "Fjern merkelappen frokost" })).toBeVisible();
  await page.getByRole("button", { name: "Laget i dag" }).click();
  await expect(page.getByText("Merket som laget i dag.")).toBeVisible();

  await page.goto("/mapper");
  const folderLink = page.getByRole("link", { name: /^Helg/ }).first();
  const folderPath = (await folderLink.getAttribute("href")) ?? "/mapper";

  await page.goto("/ukemeny");
  const form = page.getByRole("form", { name: /^Legg til på mandag/ });
  const search = form.getByRole("combobox", { name: "Oppskrift" });
  await search.click();
  await search.fill("Amerikanske");
  await form.getByRole("option").first().click();
  await page.getByRole("button", { name: "Lagre uka" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Uka er lagret." })).toBeVisible();

  await page.goto("/hva-kan-jeg-lage");
  await page.getByLabel("Legg til noe du har hjemme").fill("egg");
  await page.getByRole("button", { name: "Legg til", exact: true }).click();
  await expect(page.getByRole("button", { name: "Fjern egg" })).toBeVisible();

  return { recipePath, folderPath };
}

async function measure(page: Page, surface: Surface, scheme: Result["scheme"]): Promise<Result> {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(surface.path);
  await page.waitForLoadState("networkidle");
  if (surface.prepare) await surface.prepare(page);
  // Overganger (farger, menyer) skal være ferdige før kontrasten måles.
  await page.waitForTimeout(250);
  const result = await new AxeBuilder({ page }).withTags(WCAG_21_AA).analyze();
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  return {
    surface: surface.name,
    path: surface.path,
    scheme,
    violations: result.violations.map((v) => ({
      id: v.id,
      impact: v.impact ?? null,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
    })),
    sideways,
  };
}

function report(results: Result[], project: string) {
  mkdirSync(".e2e", { recursive: true });
  writeFileSync(`.e2e/tilgjengelighet-${project}.json`, JSON.stringify(results, null, 2));
  return results
    .filter((r) => r.violations.length > 0 || r.sideways)
    .map((r) => {
      const lines = r.violations.map(
        (v) => `    ${v.id} (${v.impact}): ${v.help}\n      ${v.nodes.join("\n      ")}`,
      );
      if (r.sideways) lines.push("    Siden ruller sidelengs.");
      return `${r.surface} (${r.path}, ${r.scheme}):\n${lines.join("\n")}`;
    })
    .join("\n\n");
}

test.describe.configure({ mode: "serial" });

test("Tilgjengelighet: alle sider uten innlogging følger WCAG 2.1 AA", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const surfaces: Surface[] = [
    { name: "Forside", path: "/" },
    { name: "Logg inn", path: "/logg-inn" },
    { name: "Lag konto", path: "/ny-konto" },
    { name: "Hent en oppskrift", path: "/importer" },
    { name: "Logg inn for å se dette", path: "/oppskrifter" },
    { name: "Du er frakoblet", path: "/frakoblet" },
    { name: "Fant ikke siden", path: "/finnes-ikke" },
  ];
  const results: Result[] = [];
  for (const surface of surfaces) {
    for (const scheme of SCHEMES) results.push(await measure(page, surface, scheme));
  }
  const problems = report(results, `${testInfo.project.name}-utlogget`);
  expect(problems, problems).toBe("");
});

test("Tilgjengelighet: alle sider med innlogging følger WCAG 2.1 AA", async ({
  page,
}, testInfo) => {
  test.setTimeout(300_000);
  await createAccount(page, `a11y-${testInfo.project.name}@e2e.recipemate.no`);
  const { recipePath, folderPath } = await seed(page);

  const surfaces: Surface[] = [
    { name: "Forside", path: "/" },
    { name: "Hent en oppskrift", path: "/importer" },
    { name: "Legg inn selv", path: "/ny" },
    { name: "Lim inn tekst", path: "/lim-inn" },
    { name: "Oppskrifter", path: "/oppskrifter" },
    {
      name: "Oppskrifter, «Mer» åpen",
      path: "/oppskrifter",
      prepare: async (page) => {
        await page.locator("summary:visible").filter({ hasText: /^Mer$/ }).click();
      },
    },
    { name: "Oppskrift", path: recipePath },
    {
      name: "Oppskrift med forslag",
      path: recipePath,
      prepare: async (page) => {
        await page.getByRole("button", { name: "Få forslag" }).click();
        await expect(page.getByText("Enkle forslag", { exact: true })).toBeVisible();
      },
    },
    {
      name: "Oppskrift, «Mer» åpen",
      path: recipePath,
      prepare: async (page) => {
        await page.locator("summary:visible").filter({ hasText: /^Mer$/ }).click();
      },
    },
    {
      name: "Oppskrift, «Lagre i mappe» åpen",
      path: recipePath,
      prepare: async (page) => {
        await page.getByRole("button", { name: /bytt mappe$/ }).click();
        await expect(page.getByRole("dialog")).toBeVisible();
      },
    },
    {
      name: "Kokemodus",
      path: recipePath,
      prepare: async (page) => {
        await page.getByRole("button", { name: "Åpne kokemodus" }).click();
        await expect(page.getByText(/^Steg 1 av/)).toBeVisible();
      },
    },
    { name: "Rediger", path: `${recipePath}/rediger` },
    { name: "Mapper", path: "/mapper" },
    { name: "Mappe", path: folderPath },
    { name: "Favoritter", path: "/favoritter" },
    { name: "Ukemeny", path: "/ukemeny" },
    { name: "Alle uker", path: "/ukemeny/uker" },
    { name: "Handleliste", path: "/handleliste" },
    { name: "Hva kan jeg lage?", path: "/hva-kan-jeg-lage" },
    {
      name: "Middagsforslag",
      path: "/middagsforslag",
      prepare: async (page) => {
        await page.getByRole("button", { name: "Foreslå en middag" }).click();
        await expect(page.getByRole("link", { name: "Åpne oppskriften" })).toBeVisible();
      },
    },
    { name: "Statistikk", path: "/statistikk" },
    { name: "Deling", path: "/delt" },
    { name: "Nylig slettet", path: "/nylig-slettet" },
    { name: "Eksport og import", path: "/sikkerhetskopi" },
  ];
  const results: Result[] = [];
  for (const surface of surfaces) {
    for (const scheme of SCHEMES) results.push(await measure(page, surface, scheme));
  }
  const problems = report(results, `${testInfo.project.name}-innlogget`);
  expect(problems, problems).toBe("");
});
