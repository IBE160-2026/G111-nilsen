import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import { createTestDb, TEST_USER_ID, type Db } from "../db/client";
import { insertUser } from "../db/repositories/user-repository";
import { isPhotoId, type PhotoStore, type StoredPhoto } from "../ports/photo-store";
import {
  ORPHAN_PHOTO_MIN_AGE_MS,
  purgeOrphanPhotos,
  readPhotoFor,
  removeRecipePhoto,
  uploadRecipePhoto,
} from "./photo-service";
import {
  copyRecipeAsVariant,
  createManualRecipe,
  deleteRecipe,
  getRecipe,
  listCollection,
  restoreDeletedRecipe,
  saveRecipeToCollection,
} from "./recipe-service";
import { acceptInvitation, inviteToCollection } from "./share-service";

const NOW = new Date("2026-12-09T12:00:00.000Z");

/** Lager i minnet: samme oppførsel som fil-lageret, uten disk. */
function memoryStore(clock = () => NOW.getTime()) {
  const files = new Map<string, StoredPhoto & { bytes: Uint8Array }>();
  let next = 0;
  const store: PhotoStore = {
    async save(bytes) {
      next += 1;
      const id = next.toString(16).padStart(32, "0");
      files.set(id, { id, modifiedMs: clock(), bytes });
      return id;
    },
    async read(id) {
      return isPhotoId(id) ? (files.get(id)?.bytes ?? null) : null;
    },
    async remove(id) {
      files.delete(id);
    },
    async list() {
      return [...files.values()].map(({ id, modifiedMs }) => ({ id, modifiedMs }));
    },
  };
  return { store, files };
}

async function photoFile(): Promise<Blob> {
  const bytes = await sharp({
    create: { width: 40, height: 30, channels: 3, background: { r: 30, g: 90, b: 70 } },
  })
    .jpeg()
    .toBuffer();
  return new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
}

function ownRecipe(db: Db, userId = TEST_USER_ID): number {
  const created = createManualRecipe(
    userId,
    { title: "Kanelboller", servings: 4, ingredients: ["5 dl mel"], steps: ["Elt."] },
    db,
  );
  if (!created.ok) throw new Error("feil");
  saveRecipeToCollection(userId, created.value.id, db);
  return created.value.id;
}

function otherUser(db: Db, email = "ola@eksempel.no"): number {
  const user = insertUser(db, { email, passwordHash: "x", createdAt: NOW.toISOString() });
  if (!user) throw new Error("feil");
  return user.id;
}

describe("uploadRecipePhoto (Story 7.5)", () => {
  it("lagrer bildet på eierens oppskrift", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const result = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(files.has(result.value.photoId)).toBe(true);
    const recipe = getRecipe(id, db);
    expect(recipe.ok && recipe.value.photoId).toBe(result.value.photoId);
    const stored = files.get(result.value.photoId)!.bytes;
    expect((await sharp(stored).metadata()).format).toBe("webp");
  });

  it("krever innlogging og at brukeren eier oppskriften", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const stranger = otherUser(db);
    const anonymous = await uploadRecipePhoto(null, id, await photoFile(), db, store);
    expect(anonymous.ok ? null : anonymous.error.kind).toBe("login_required");
    const foreign = await uploadRecipePhoto(stranger, id, await photoFile(), db, store);
    expect(foreign.ok ? null : foreign.error.kind).toBe("not_found");
    const missing = await uploadRecipePhoto(TEST_USER_ID, 9999, await photoFile(), db, store);
    expect(missing.ok ? null : missing.error.kind).toBe("not_found");
    expect(files.size).toBe(0);
  });

  it("avviser filer som ikke er bilder, uten å lagre noe", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const svg = new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: "image/jpeg" });
    const result = await uploadRecipePhoto(TEST_USER_ID, id, svg, db, store);
    expect(result.ok ? null : result.error.detail).toBe("photo_type");
    const notAFile = await uploadRecipePhoto(TEST_USER_ID, id, "tekst", db, store);
    expect(notAFile.ok ? null : notAFile.error.detail).toBe("photo_empty");
    expect(files.size).toBe(0);
  });

  it("bytter bildet og sletter det gamle når ingen andre bruker det", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const first = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    const second = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!first.ok || !second.ok) throw new Error("feil");
    expect([...files.keys()]).toEqual([second.value.photoId]);
  });

  it("bytte lykkes selv om det gamle bildet ikke kan slettes; ryddingen tar det senere (Story 7.13)", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const first = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!first.ok) throw new Error("feil");
    const failing: PhotoStore = {
      ...store,
      remove: async () => {
        throw Object.assign(new Error("ingen tilgang"), { code: "EPERM" });
      },
    };
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const second = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, failing);
    expect(second.ok).toBe(true);
    expect(files.has(first.value.photoId)).toBe(true);
    expect(await removeRecipePhoto(TEST_USER_ID, id, db, failing)).toEqual({
      ok: true,
      value: { id },
    });
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it("en kopi deler bildet, og fila beholdes så lenge én oppskrift bruker den", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    const uploaded = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!uploaded.ok) throw new Error("feil");
    const copy = copyRecipeAsVariant(id, "Kopi av ", db);
    if (!copy.ok) throw new Error("feil");
    const copied = getRecipe(copy.value.id, db);
    expect(copied.ok && copied.value.photoId).toBe(uploaded.value.photoId);
    await removeRecipePhoto(TEST_USER_ID, id, db, store);
    expect(files.has(uploaded.value.photoId)).toBe(true);
    await removeRecipePhoto(TEST_USER_ID, copy.value.id, db, store);
    expect(files.size).toBe(0);
  });
});

describe("removeRecipePhoto (Story 7.5)", () => {
  it("bare eieren kan fjerne bildet", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore();
    const id = ownRecipe(db);
    await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    const stranger = otherUser(db);
    const result = await removeRecipePhoto(stranger, id, db, store);
    expect(result.ok ? null : result.error.kind).toBe("not_found");
    expect(files.size).toBe(1);
    expect((await removeRecipePhoto(TEST_USER_ID, id, db, store)).ok).toBe(true);
    const recipe = getRecipe(id, db);
    expect(recipe.ok && recipe.value.photoId).toBeNull();
  });
});

describe("readPhotoFor (Story 7.5)", () => {
  it("viser bildet for eieren og dem eieren deler samlingen med, ikke for andre", async () => {
    const db = createTestDb();
    const { store } = memoryStore();
    const id = ownRecipe(db);
    const uploaded = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!uploaded.ok) throw new Error("feil");
    const photoId = uploaded.value.photoId;
    const friend = otherUser(db, "venn@eksempel.no");
    const stranger = otherUser(db, "fremmed@eksempel.no");

    expect(await readPhotoFor(TEST_USER_ID, photoId, db, store)).not.toBeNull();
    expect(await readPhotoFor(null, photoId, db, store)).toBeNull();
    expect(await readPhotoFor(stranger, photoId, db, store)).toBeNull();
    expect(await readPhotoFor(friend, photoId, db, store)).toBeNull();

    const share = inviteToCollection(TEST_USER_ID, "venn@eksempel.no", db, NOW);
    if (!share.ok) throw new Error("feil");
    acceptInvitation(friend, share.value.id, db);
    expect(await readPhotoFor(friend, photoId, db, store)).not.toBeNull();
    expect(await readPhotoFor(stranger, photoId, db, store)).toBeNull();
  });

  it("gir et lite utsnitt med size «small», med samme tilgangssjekk (Story 7.6)", async () => {
    const db = createTestDb();
    const { store } = memoryStore();
    const id = ownRecipe(db);
    const uploaded = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!uploaded.ok) throw new Error("feil");
    const small = await readPhotoFor(TEST_USER_ID, uploaded.value.photoId, db, store, "small");
    const meta = await sharp(small!).metadata();
    expect([meta.width, meta.height]).toEqual([240, 180]);
    expect(await readPhotoFor(null, uploaded.value.photoId, db, store, "small")).toBeNull();
  });

  it("bilde-id-en følger med i oppskriftslisten (Story 7.6)", async () => {
    const db = createTestDb();
    const { store } = memoryStore();
    const id = ownRecipe(db);
    const uploaded = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    if (!uploaded.ok) throw new Error("feil");
    const collection = listCollection(TEST_USER_ID, db);
    expect(collection.ok && collection.value[0].photoId).toBe(uploaded.value.photoId);
  });

  it("ugyldig eller ukjent id gir ingen bilde", async () => {
    const db = createTestDb();
    const { store } = memoryStore();
    for (const id of ["../x", "", 42, null, "f".repeat(32)]) {
      expect(await readPhotoFor(TEST_USER_ID, id, db, store)).toBeNull();
    }
  });
});

describe("purgeOrphanPhotos (Story 7.5)", () => {
  it("sletter gamle bilder ingen bruker, men beholder nye, brukte og dem i «Nylig slettet»", async () => {
    const db = createTestDb();
    let clock = NOW.getTime() - 2 * ORPHAN_PHOTO_MIN_AGE_MS;
    const { store, files } = memoryStore(() => clock);
    const kept = ownRecipe(db);
    const trashed = ownRecipe(db);
    const used = await uploadRecipePhoto(TEST_USER_ID, kept, await photoFile(), db, store);
    const inTrash = await uploadRecipePhoto(TEST_USER_ID, trashed, await photoFile(), db, store);
    const orphan = await store.save(new Uint8Array([1]));
    clock = NOW.getTime();
    const fresh = await store.save(new Uint8Array([2]));
    if (!used.ok || !inTrash.ok) throw new Error("feil");
    expect(deleteRecipe(trashed, db, NOW).ok).toBe(true);

    expect(await purgeOrphanPhotos(NOW, db, store)).toBe(1);
    expect(files.has(orphan)).toBe(false);
    expect(files.has(fresh)).toBe(true);
    expect(files.has(used.value.photoId)).toBe(true);
    expect(files.has(inTrash.value.photoId)).toBe(true);
  });

  it("én fil som ikke kan slettes, stopper ikke ryddingen av de andre (Story 7.13)", async () => {
    const db = createTestDb();
    const { store, files } = memoryStore(() => NOW.getTime() - 2 * ORPHAN_PHOTO_MIN_AGE_MS);
    const stuck = await store.save(new Uint8Array([1]));
    const other = await store.save(new Uint8Array([2]));
    const failing: PhotoStore = {
      ...store,
      remove: async (id) => {
        if (id === stuck) throw Object.assign(new Error("ingen tilgang"), { code: "EACCES" });
        await store.remove(id);
      },
    };
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await purgeOrphanPhotos(NOW, db, failing)).toBe(1);
    expect(files.has(stuck)).toBe(true);
    expect(files.has(other)).toBe(false);
    error.mockRestore();
  });

  it("en oppskrift som hentes tilbake fra «Nylig slettet», har bildet sitt igjen", async () => {
    const db = createTestDb();
    const { store } = memoryStore();
    const id = ownRecipe(db);
    const uploaded = await uploadRecipePhoto(TEST_USER_ID, id, await photoFile(), db, store);
    const deleted = deleteRecipe(id, db, NOW);
    if (!uploaded.ok || !deleted.ok || deleted.value.trashId === null) throw new Error("feil");
    const restored = restoreDeletedRecipe(TEST_USER_ID, deleted.value.trashId, db, NOW);
    if (!restored.ok) throw new Error("feil");
    const recipe = getRecipe(restored.value.id, db);
    expect(recipe.ok && recipe.value.photoId).toBe(uploaded.value.photoId);
  });
});
