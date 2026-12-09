import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isPhotoId, type PhotoStore, type StoredPhoto } from "../ports/photo-store";

const FILE_PATTERN = /^([0-9a-f]{32})\.webp$/;

function isMissing(error: unknown): boolean {
  return (error as NodeJS.ErrnoException | null)?.code === "ENOENT";
}

/**
 * Bildelager i en mappe på disk (Story 7.5): én fil `<id>.webp` per bilde. Id-en er tilfeldig
 * (128 bit), så den ikke kan gjettes eller kollidere. Fila skrives først til en midlertidig fil og
 * flyttes på plass, så et halvveis skrevet bilde aldri vises.
 */
export function createFilePhotoStore(directory: string): PhotoStore {
  const path = (id: string) => join(directory, `${id}.webp`);

  return {
    async save(webp) {
      await mkdir(directory, { recursive: true });
      const id = randomBytes(16).toString("hex");
      const temporary = join(directory, `.${id}.tmp`);
      await writeFile(temporary, webp, { flag: "wx" });
      await rename(temporary, path(id));
      return id;
    },

    async read(id) {
      if (!isPhotoId(id)) return null;
      try {
        return await readFile(path(id));
      } catch (error) {
        if (isMissing(error)) return null;
        throw error;
      }
    },

    async remove(id) {
      if (!isPhotoId(id)) return;
      try {
        await unlink(path(id));
      } catch (error) {
        if (!isMissing(error)) throw error;
      }
    },

    async list() {
      let names: string[];
      try {
        names = await readdir(directory);
      } catch (error) {
        if (isMissing(error)) return [];
        throw error;
      }
      const photos: StoredPhoto[] = [];
      for (const name of names) {
        const match = FILE_PATTERN.exec(name);
        if (!match) continue;
        try {
          photos.push({ id: match[1], modifiedMs: (await stat(join(directory, name))).mtimeMs });
        } catch (error) {
          if (!isMissing(error)) throw error;
        }
      }
      return photos;
    },
  };
}
