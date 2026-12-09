import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFilePhotoStore } from "./file-photo-store";

const dirs: string[] = [];
function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "bilder-"));
  dirs.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("createFilePhotoStore (Story 7.5)", () => {
  it("lagrer, leser, lister og sletter bilder med tilfeldig id", async () => {
    const dir = join(tempDir(), "ny-mappe");
    const store = createFilePhotoStore(dir);
    const id = await store.save(new Uint8Array([1, 2, 3]));
    expect(id).toMatch(/^[0-9a-f]{32}$/);
    expect(Array.from((await store.read(id)) ?? [])).toEqual([1, 2, 3]);
    expect((await store.list()).map((photo) => photo.id)).toEqual([id]);
    expect(readdirSync(dir)).toEqual([`${id}.webp`]);
    const other = await store.save(new Uint8Array([4]));
    expect(other).not.toBe(id);
    await store.remove(id);
    expect(await store.read(id)).toBeNull();
    expect((await store.list()).map((photo) => photo.id)).toEqual([other]);
  });

  it("godtar bare gyldige id-er, så ingen sti kan peke ut av mappen", async () => {
    const store = createFilePhotoStore(tempDir());
    for (const id of [
      "../hemmelig",
      "..%2Fx",
      "ABCDEF0123456789ABCDEF0123456789",
      "",
      "a".repeat(33),
    ]) {
      expect(await store.read(id)).toBeNull();
      await expect(store.remove(id)).resolves.toBeUndefined();
    }
  });

  it("en mappe som ikke finnes, gir tom liste og ingen bilder", async () => {
    const store = createFilePhotoStore(join(tempDir(), "finnes-ikke"));
    expect(await store.list()).toEqual([]);
    expect(await store.read("0".repeat(32))).toBeNull();
  });
});
