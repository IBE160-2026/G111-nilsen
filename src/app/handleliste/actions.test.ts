import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb, type Db, TEST_USER_ID } from "@/server/db/client";
import { listChecks } from "@/server/services/meal-plan-service";
import { listPantry } from "@/server/services/pantry-service";
import { insertRecipe } from "@/server/db/repositories/recipe-repository";
import { listSavedListChecks, listSavedLists } from "@/server/services/shopping-list-service";

const session = vi.hoisted(() => ({ userId: 1 as number | null }));
vi.mock("@/server/session", () => ({
  currentUserId: async () => session.userId,
  currentUser: async () =>
    session.userId === null ? null : { id: session.userId, email: "test@example.com" },
}));

const state = vi.hoisted(() => ({ db: null as Db | null }));

const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath }));

vi.mock("@/server/db/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/db/client")>();
  return { ...actual, getDb: () => state.db! };
});

const {
  addToPantry,
  clearPantryItems,
  deleteShoppingList,
  fetchChecks,
  removeFromPantry,
  saveSharedShoppingList,
  saveShoppingList,
  setListItemChecked,
  setWeekItemChecked,
} = await import("./actions");

beforeEach(() => {
  state.db = createTestDb();
});

const stored = () => {
  const result = listPantry(TEST_USER_ID, state.db!);
  return result.ok ? result.value.map((item) => item.name) : [];
};

describe("addToPantry", () => {
  it("lagrer navnet og gir det tilbake med id", async () => {
    const result = await addToPantry("Salt");
    expect(result).toMatchObject({ ok: true, item: { name: "Salt" } });
    expect(stored()).toEqual(["Salt"]);
  });

  it("gir en melding under navnefeltet for tomt og for langt navn", async () => {
    expect(await addToPantry("  ")).toEqual({
      ok: false,
      field: "name",
      message: "Skriv hva du har hjemme.",
    });
    expect(await addToPantry("x".repeat(61))).toEqual({
      ok: false,
      field: "name",
      message: "Navnet kan være maks 60 tegn. Gjør det kortere.",
    });
    expect(stored()).toEqual([]);
  });

  it("avviser noe som ikke er tekst", async () => {
    expect(await addToPantry(5 as unknown as string)).toMatchObject({ ok: false, field: "name" });
  });

  it("gir en generell melding og logger når databasen feiler", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    state.db = null;
    const result = await addToPantry("Salt");
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.field).toBeUndefined();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

describe("removeFromPantry", () => {
  it("fjerner oppføringen", async () => {
    const added = await addToPantry("Salt");
    if (!added.ok) throw new Error("feil");
    expect(await removeFromPantry(added.item.id)).toEqual({ ok: true });
    expect(stored()).toEqual([]);
  });

  it("gir en melding for ukjent og ugyldig id", async () => {
    for (const id of [999, 0, -3, 1.5, "1" as unknown as number]) {
      const result = await removeFromPantry(id);
      expect(result.ok).toBe(false);
    }
  });
});

describe("clearPantryItems", () => {
  it("tømmer «Har hjemme» for den innloggede", async () => {
    await addToPantry("Salt");
    await addToPantry("Olje");
    expect(await clearPantryItems()).toEqual({ ok: true });
    expect(stored()).toEqual([]);
  });

  it("ber om innlogging uten innlogging", async () => {
    session.userId = null;
    expect(await clearPantryItems()).toMatchObject({ ok: false });
    session.userId = TEST_USER_ID;
  });
});

describe("setWeekItemChecked", () => {
  it("lagrer og fjerner en avkrysning for uka", async () => {
    expect(await setWeekItemChecked(null, "2026-11-09", "melk|dl", true)).toEqual({ ok: true });
    const stored = () => {
      const result = listChecks(TEST_USER_ID, "2026-11-09", state.db!);
      return result.ok ? result.value : [];
    };
    expect(stored()).toEqual(["melk|dl"]);
    expect(await setWeekItemChecked(null, "2026-11-09", "melk|dl", false)).toEqual({ ok: true });
    expect(stored()).toEqual([]);
  });

  it("avviser ugyldig input og krever innlogging", async () => {
    expect(await setWeekItemChecked(null, "i-morgen", "melk|dl", true)).toMatchObject({
      ok: false,
    });
    expect(await setWeekItemChecked(null, "2026-11-09", "", true)).toMatchObject({ ok: false });
    session.userId = null;
    expect(await setWeekItemChecked(null, "2026-11-09", "melk|dl", true)).toMatchObject({
      ok: false,
    });
    session.userId = TEST_USER_ID;
  });
});

describe("saveShoppingList og deleteShoppingList (Story 6.4g)", () => {
  const T = "2026-11-09T10:00:00.000Z";
  let recipeId = 0;
  beforeEach(() => {
    session.userId = TEST_USER_ID;
    revalidatePath.mockClear();
    recipeId = insertRecipe(state.db!, {
      title: "Pannekaker",
      sourceUrl: null,
      sourceName: null,
      originalServings: 4,
      selectedServings: null,
      savedAt: T,
      createdAt: T,
      updatedAt: T,
      ingredients: [],
      steps: [],
      userId: TEST_USER_ID,
    });
  });
  const lists = () => {
    const result = listSavedLists(TEST_USER_ID, state.db!);
    return result.ok ? result.value.map((list) => list.name) : [];
  };

  it("lagrer listen med navn (opprenset), gir id og navn, og oppdaterer /handleliste", async () => {
    const result = await saveShoppingList({
      name: "  Uke   46 ",
      items: [{ recipeId, servings: 3 }],
    });
    expect(result).toEqual({ ok: true, id: expect.any(Number), name: "Uke 46" });
    expect(lists()).toEqual(["Uke 46"]);
    expect(revalidatePath).toHaveBeenCalledWith("/handleliste");
  });

  it("gir egne meldinger for tomt og for langt navn, ingen oppskrifter og ugyldig antall", async () => {
    const items = [{ recipeId, servings: 3 }];
    expect(await saveShoppingList({ name: " ", items })).toEqual({
      ok: false,
      message: "Skriv et navn på listen.",
    });
    expect(await saveShoppingList({ name: "x".repeat(61), items })).toEqual({
      ok: false,
      message: "Navnet kan være opptil 60 tegn.",
    });
    expect(await saveShoppingList({ name: "Liste", items: [] })).toEqual({
      ok: false,
      message: "Velg minst én oppskrift før du lagrer.",
    });
    expect(
      (await saveShoppingList({ name: "Liste", items: [{ recipeId, servings: 99 }] })).ok,
    ).toBe(false);
    expect(lists()).toEqual([]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("avviser feil typer, ukjent oppskrift og manglende innlogging", async () => {
    for (const input of [null, "x", { name: 5, items: [] }, { name: "a", items: "x" }]) {
      expect((await saveShoppingList(input as never)).ok).toBe(false);
    }
    expect(
      (await saveShoppingList({ name: "Liste", items: [{ recipeId: 999, servings: 2 }] })).ok,
    ).toBe(false);
    session.userId = null;
    expect((await saveShoppingList({ name: "Liste", items: [{ recipeId, servings: 2 }] })).ok).toBe(
      false,
    );
    expect(lists()).toEqual([]);
  });

  it("sletter en liste, og gir en melding for ukjent id og uten innlogging", async () => {
    const saved = await saveShoppingList({ name: "Min", items: [{ recipeId, servings: 2 }] });
    if (!saved.ok) throw new Error("feil");
    for (const id of [999, 0, -1, 1.5, "1" as unknown as number])
      expect((await deleteShoppingList(id)).ok).toBe(false);
    session.userId = null;
    expect((await deleteShoppingList(saved.id)).ok).toBe(false);
    session.userId = TEST_USER_ID;
    expect(await deleteShoppingList(saved.id)).toEqual({ ok: true });
    expect(lists()).toEqual([]);
  });
});

describe("delt handleliste (Story 7.14)", () => {
  const T = "2026-11-09T10:00:00.000Z";
  const IDA = 2;
  const OLA = 3;
  let idaRecipe = 0;
  let perRecipe = 0;

  function addUser(id: number, email: string) {
    state
      .db!.$client.prepare(
        "insert into users (id, email, password_hash, created_at) values (?, ?, 'x', '2026-01-01T00:00:00.000Z')",
      )
      .run(id, email);
  }
  function recipeOf(userId: number, title: string): number {
    return insertRecipe(state.db!, {
      title,
      sourceUrl: null,
      sourceName: null,
      originalServings: 4,
      selectedServings: null,
      savedAt: T,
      createdAt: T,
      updatedAt: T,
      ingredients: [],
      steps: [],
      userId,
    });
  }
  function share(owner: number, member: number, status = "accepted") {
    state
      .db!.$client.prepare(
        "insert into shares (owner_id, member_id, status, created_at) values (?, ?, ?, ?)",
      )
      .run(owner, member, status, T);
  }

  beforeEach(() => {
    addUser(IDA, "ida@eksempel.no");
    addUser(OLA, "ola@eksempel.no");
    idaRecipe = recipeOf(IDA, "Idas vafler");
    perRecipe = recipeOf(TEST_USER_ID, "Pers taco");
    session.userId = TEST_USER_ID;
  });

  it("med godtatt deling kan mottakeren krysse av i eierens uke, og eieren ser det", async () => {
    share(IDA, TEST_USER_ID);
    expect(await setWeekItemChecked(IDA, "2026-11-09", "egg|", true)).toEqual({ ok: true });
    const ida = listChecks(IDA, "2026-11-09", state.db!);
    expect(ida.ok && ida.value).toEqual(["egg|"]);
    expect(await fetchChecks(IDA, { week: "2026-11-09" })).toEqual(["egg|"]);
    session.userId = IDA;
    expect(await fetchChecks(null, { week: "2026-11-09" })).toEqual(["egg|"]);
  });

  it("mottakeren kan lagre og krysse av i eierens lagrede liste, men bare med eierens oppskrifter", async () => {
    share(IDA, TEST_USER_ID);
    const saved = await saveSharedShoppingList(IDA, {
      name: "Helg",
      items: [{ recipeId: idaRecipe, servings: 2 }],
    });
    if (!saved.ok) throw new Error("feil");
    const idaLists = listSavedLists(IDA, state.db!);
    expect(idaLists.ok && idaLists.value.map((list) => list.name)).toEqual(["Helg"]);
    expect(lists()).toEqual([]);
    // Egen oppskrift kan ikke legges i eierens liste.
    expect(
      (
        await saveSharedShoppingList(IDA, {
          name: "Helg",
          items: [{ recipeId: perRecipe, servings: 2 }],
        })
      ).ok,
    ).toBe(false);
    expect(await setListItemChecked(IDA, saved.id, "melk|dl", true)).toEqual({ ok: true });
    const checks = listSavedListChecks(IDA, saved.id, state.db!);
    expect(checks.ok && checks.value).toEqual(["melk|dl"]);
    expect(await fetchChecks(IDA, { listId: saved.id })).toEqual(["melk|dl"]);
    // Bare eieren kan slette.
    expect((await deleteShoppingList(saved.id)).ok).toBe(false);
  });

  it("uten godtatt deling, eller etter at den er avsluttet, finnes ikke eierens lister", async () => {
    share(IDA, TEST_USER_ID, "pending");
    session.userId = IDA;
    const saved = await saveShoppingList({
      name: "Idas",
      items: [{ recipeId: idaRecipe, servings: 2 }],
    });
    if (!saved.ok) throw new Error("feil");
    for (const user of [TEST_USER_ID, OLA]) {
      session.userId = user;
      expect((await setWeekItemChecked(IDA, "2026-11-09", "egg|", true)).ok).toBe(false);
      expect((await setListItemChecked(IDA, saved.id, "egg|", true)).ok).toBe(false);
      expect(await fetchChecks(IDA, { listId: saved.id })).toBeNull();
      expect(await fetchChecks(IDA, { week: "2026-11-09" })).toBeNull();
      expect(
        (
          await saveSharedShoppingList(IDA, {
            name: "Idas",
            items: [{ recipeId: idaRecipe, servings: 3 }],
          })
        ).ok,
      ).toBe(false);
    }
    const ida = listChecks(IDA, "2026-11-09", state.db!);
    expect(ida.ok && ida.value).toEqual([]);
  });

  it("avviser ugyldig eier, liste og mål, og krever innlogging", async () => {
    share(IDA, TEST_USER_ID);
    for (const owner of [0, -1, 1.5, "2" as unknown as number])
      expect((await setWeekItemChecked(owner, "2026-11-09", "egg|", true)).ok).toBe(false);
    expect((await setListItemChecked(IDA, 0, "egg|", true)).ok).toBe(false);
    expect((await setListItemChecked(IDA, 999, "egg|", true)).ok).toBe(false);
    expect(await fetchChecks(IDA, { week: "x".repeat(50) } as never)).toBeNull();
    expect(await fetchChecks(IDA, { listId: "1" } as never)).toBeNull();
    session.userId = null;
    expect(await fetchChecks(null, { week: "2026-11-09" })).toBeNull();
    expect((await setListItemChecked(null, 1, "egg|", true)).ok).toBe(false);
  });

  it("egne lagrede lister husker også avkrysningene", async () => {
    const saved = await saveShoppingList({
      name: "Min",
      items: [{ recipeId: perRecipe, servings: 2 }],
    });
    if (!saved.ok) throw new Error("feil");
    expect(await setListItemChecked(null, saved.id, "egg|", true)).toEqual({ ok: true });
    expect(await fetchChecks(null, { listId: saved.id })).toEqual(["egg|"]);
    expect(await setListItemChecked(null, saved.id, "egg|", false)).toEqual({ ok: true });
    expect(await fetchChecks(null, { listId: saved.id })).toEqual([]);
  });

  function lists() {
    const result = listSavedLists(TEST_USER_ID, state.db!);
    return result.ok ? result.value.map((list) => list.name) : [];
  }
});
