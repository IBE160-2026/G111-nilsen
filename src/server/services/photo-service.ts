import "server-only";
import { appError, err, ok, type Result } from "@/lib/result";
import { createFilePhotoStore } from "../adapters/file-photo-store";
import { makeThumbnail, processPhoto } from "../adapters/photo-processing";
import { config } from "../config";
import { getDb, type Db } from "../db/client";
import {
  findRecipeOwner,
  findRecipePhotoId,
  recipeIdsWithPhoto,
  setRecipePhotoId,
} from "../db/repositories/recipe-repository";
import { referencedPhotoIds } from "../db/repositories/trash-repository";
import { isPhotoId, type PhotoStore } from "../ports/photo-store";
import { canViewRecipe } from "./recipe-service";

/** Lageret for hele prosessen, i `config.photoDir`. */
let defaultStore: PhotoStore | null = null;
export function photoStore(): PhotoStore {
  defaultStore ??= createFilePhotoStore(config.photoDir);
  return defaultStore;
}

/** Bilder som ingen oppskrift bruker, slettes først når de er så gamle (en opplasting kan pågå). */
export const ORPHAN_PHOTO_MIN_AGE_MS = 60 * 60 * 1000;

/** Det som trengs fra en opplastet fil (en `File` fra skjemaet). */
type Upload = { size: number; arrayBuffer(): Promise<ArrayBuffer> };

function isUpload(value: unknown): value is Upload {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Upload).size === "number" &&
    typeof (value as Upload).arrayBuffer === "function"
  );
}

/** Bare eieren kan endre bildet; en import uten eier kan ikke få bilde. */
function ownsRecipe(userId: number | null, recipeId: number, db: Db): boolean {
  if (userId === null || !Number.isSafeInteger(recipeId) || recipeId < 1) return false;
  return findRecipeOwner(db, recipeId)?.userId === userId;
}

/** Sletter fila når ingen oppskrift (eller «Nylig slettet») bruker den lenger. */
/**
 * Sletter fila når ingen bruker den lenger. Feiler slettingen, logges det bare: databasen er
 * allerede oppdatert, og den timevise ryddingen tar fila senere (Story 7.13).
 */
async function removeIfUnused(photoId: string, db: Db, store: PhotoStore): Promise<void> {
  try {
    if (!referencedPhotoIds(db).has(photoId)) await store.remove(photoId);
  } catch (error) {
    console.error(`Kunne ikke slette bildet ${photoId}`, error);
  }
}

/**
 * Legger til eller bytter det egne bildet på en oppskrift (Story 7.5). Krever innlogging og at
 * brukeren eier oppskriften. Bildet sjekkes og behandles (`processPhoto`), lagres med ny id, og
 * det gamle bildet slettes hvis ingen annen oppskrift bruker det. Gir den nye id-en.
 */
export async function uploadRecipePhoto(
  userId: number | null,
  recipeId: number,
  file: unknown,
  db: Db = getDb(),
  store: PhotoStore = photoStore(),
): Promise<Result<{ photoId: string }>> {
  if (userId === null) return err(appError("login_required"));
  if (!ownsRecipe(userId, recipeId, db)) return err(appError("not_found"));
  if (!isUpload(file)) return err(appError("validation", "photo_empty"));

  const processed = await processPhoto(new Uint8Array(await file.arrayBuffer()));
  if (!processed.ok) return processed;

  const previous = findRecipePhotoId(db, recipeId);
  const photoId = await store.save(processed.value);
  if (!setRecipePhotoId(db, recipeId, photoId)) {
    // Oppskriften ble slettet mens bildet ble behandlet.
    await store.remove(photoId);
    return err(appError("not_found"));
  }
  if (previous) await removeIfUnused(previous, db, store);
  return ok({ photoId });
}

/** Fjerner det egne bildet fra en oppskrift (Story 7.5); fila slettes når ingen bruker den. */
export async function removeRecipePhoto(
  userId: number | null,
  recipeId: number,
  db: Db = getDb(),
  store: PhotoStore = photoStore(),
): Promise<Result<{ id: number }>> {
  if (userId === null) return err(appError("login_required"));
  if (!ownsRecipe(userId, recipeId, db)) return err(appError("not_found"));
  const previous = findRecipePhotoId(db, recipeId);
  setRecipePhotoId(db, recipeId, null);
  if (previous) await removeIfUnused(previous, db, store);
  return ok({ id: recipeId });
}

/**
 * Bildet for `viewer` (Story 7.5): bare når `viewer` kan se minst én oppskrift som viser det
 * (sin egen, en delt samling eller en import uten eier). Ellers `null`, også når id-en er
 * ugyldig, så man ikke kan finne ut hvilke bilder som finnes. `size: "small"` gir et lite
 * utsnitt (4:3) til oppskriftskortene (Story 7.6).
 */
export async function readPhotoFor(
  viewer: number | null,
  photoId: unknown,
  db: Db = getDb(),
  store: PhotoStore = photoStore(),
  size: PhotoSize = "full",
): Promise<Uint8Array | null> {
  if (!isPhotoId(photoId)) return null;
  const visible = recipeIdsWithPhoto(db, photoId).some((id) => canViewRecipe(viewer, id, db));
  if (!visible) return null;
  const bytes = await store.read(photoId);
  if (bytes === null || size === "full") return bytes;
  return makeThumbnail(bytes);
}

/** Hele bildet, eller det lille utsnittet til oppskriftskortene (Story 7.6). */
export type PhotoSize = "full" | "small";

/**
 * Sletter bildefiler som ingen oppskrift eller «Nylig slettet» bruker lenger, og som er eldre
 * enn en time (Story 7.5). Kjøres sammen med den andre ryddingen (`instrumentation.ts`), så
 * bilder fra slettede kontoer og tømt søppel også forsvinner. Gir antall slettede.
 */
export async function purgeOrphanPhotos(
  now: Date = new Date(),
  db: Db = getDb(),
  store: PhotoStore = photoStore(),
): Promise<number> {
  const used = referencedPhotoIds(db);
  let removed = 0;
  for (const photo of await store.list()) {
    if (used.has(photo.id) || now.getTime() - photo.modifiedMs < ORPHAN_PHOTO_MIN_AGE_MS) continue;
    try {
      await store.remove(photo.id);
      removed += 1;
    } catch (error) {
      // Én fil som ikke kan slettes, skal ikke stoppe resten av ryddingen (Story 7.13).
      console.error(`Kunne ikke slette bildet ${photo.id}`, error);
    }
  }
  return removed;
}
