import "server-only";
import { cleanPantryName, pantryNameKey } from "@/lib/pantry-name";
import { isSelectedServings } from "@/lib/recipe-input";
import { appError, err, ok, type Result } from "@/lib/result";
import { getDb, type Db } from "../db/client";
import { listSharesWithMe, mayViewShared } from "./share-service";
import {
  countShoppingLists,
  deleteShoppingListRow,
  findShoppingList,
  listListChecks,
  listShoppingLists,
  saveShoppingListRow,
  setListCheck,
  type SavedList,
  type SavedListSummary,
} from "../db/repositories/shopping-list-repository";

export type { SavedList, SavedListSummary };

/** Lengste navn på en lagret handleliste. */
export const LIST_NAME_MAX_LENGTH = 60;
/** Flest oppskrifter i én liste (samme tak som handlelisten ellers). */
export const LIST_RECIPES_MAX = 50;
/** Flest lagrede lister per bruker. */
export const SAVED_LISTS_MAX = 50;

/** Brukerens lagrede handlelister, sist lagret først (Story 6.4g). */
export function listSavedLists(userId: number, db: Db = getDb()): Result<SavedListSummary[]> {
  return ok(listShoppingLists(db, userId));
}

/** Én lagret liste, eller `not_found` (ukjent id eller en annens liste). */
export function getSavedList(userId: number, id: unknown, db: Db = getDb()): Result<SavedList> {
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1)
    return err(appError("not_found"));
  const list = findShoppingList(db, userId, id);
  return list ? ok(list) : err(appError("not_found"));
}

/**
 * Lagrer valgte oppskrifter med porsjoner under et navn. Samme navn (uavhengig av store og små
 * bokstaver) erstatter den som finnes. Tomt eller for langt navn (`name_required`, `name_too_long`),
 * ingen eller for mange oppskrifter (`items`), ugyldig antall (`servings`) og for mange lister
 * (`limit`) gir `validation`; en oppskrift som ikke er brukerens lagrede gir `not_found`.
 */
export function saveSavedList(
  userId: number,
  name: unknown,
  items: unknown,
  db: Db = getDb(),
  now: () => Date = () => new Date(),
): Result<{ id: number }> {
  if (typeof name !== "string") return err(appError("validation", "name_required"));
  const clean = cleanPantryName(name);
  if (clean === "") return err(appError("validation", "name_required"));
  if (clean.length > LIST_NAME_MAX_LENGTH) return err(appError("validation", "name_too_long"));
  if (!Array.isArray(items) || items.length === 0 || items.length > LIST_RECIPES_MAX)
    return err(appError("validation", "items"));
  const seen = new Set<number>();
  const cleanItems: { recipeId: number; servings: number }[] = [];
  for (const item of items as Record<string, unknown>[]) {
    if (typeof item !== "object" || item === null) return err(appError("validation", "items"));
    const { recipeId, servings } = item;
    if (typeof recipeId !== "number" || !Number.isSafeInteger(recipeId) || recipeId < 1)
      return err(appError("not_found"));
    if (!isSelectedServings(servings)) return err(appError("validation", "servings"));
    if (seen.has(recipeId)) return err(appError("validation", "items"));
    seen.add(recipeId);
    cleanItems.push({ recipeId, servings });
  }
  const key = pantryNameKey(clean);
  const exists = listShoppingLists(db, userId).some((list) => pantryNameKey(list.name) === key);
  if (!exists && countShoppingLists(db, userId) >= SAVED_LISTS_MAX)
    return err(appError("validation", "limit"));
  const id = saveShoppingListRow(db, userId, clean, key, cleanItems, now().toISOString());
  return id === null ? err(appError("not_found")) : ok({ id });
}

/** Sletter en lagret handleliste. Ukjent id eller en annens liste gir `not_found`. */
export function removeSavedList(
  userId: number,
  id: unknown,
  db: Db = getDb(),
): Result<{ id: number }> {
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1)
    return err(appError("not_found"));
  return deleteShoppingListRow(db, userId, id) ? ok({ id }) : err(appError("not_found"));
}

/** Lengste nøkkel for en vare i handlelisten (samme som for ukene). */
export const LIST_CHECK_KEY_MAX_LENGTH = 200;

/**
 * Om `viewer` kan bruke handlelistene til `owner` (Story 7.14): sine egne, eller listene til en
 * som deler samlingen med `viewer` og der delingen er godtatt. Deling gir her både lesing,
 * avkrysning og lagring, men ikke sletting.
 */
export function canUseListsOf(viewer: number | null, owner: unknown, db: Db = getDb()): boolean {
  if (viewer === null || typeof owner !== "number" || !Number.isSafeInteger(owner) || owner < 1)
    return false;
  return viewer === owner || mayViewShared(viewer, owner, db);
}

/** Avkrysningene i en lagret liste, eller `not_found` (ukjent liste eller en annens). */
export function listSavedListChecks(
  userId: number,
  listId: unknown,
  db: Db = getDb(),
): Result<string[]> {
  const list = getSavedList(userId, listId, db);
  if (!list.ok) return list;
  return ok(listListChecks(db, list.value.id));
}

/**
 * Krysser av (eller fjerner avkrysningen for) en vare i en av `userId` sine lagrede lister
 * (Story 7.14). Ukjent liste gir `not_found`; tom eller for lang nøkkel og ugyldig verdi gir
 * `validation`.
 */
export function setSavedListCheck(
  userId: number,
  listId: unknown,
  key: unknown,
  checked: unknown,
  db: Db = getDb(),
): Result<{ checked: boolean }> {
  if (typeof key !== "string" || key === "" || key.length > LIST_CHECK_KEY_MAX_LENGTH)
    return err(appError("validation", "key"));
  if (typeof checked !== "boolean") return err(appError("validation", "checked"));
  const list = getSavedList(userId, listId, db);
  if (!list.ok) return list;
  setListCheck(db, list.value.id, key, checked);
  return ok({ checked });
}

/** En som deler samlingen sin med brukeren, med listene sine (Story 7.14). */
export type SharedListsOwner = { ownerId: number; email: string; lists: SavedListSummary[] };

/** Eierne som deler med `viewer` (godtatt deling), med sine lagrede lister, i delingsrekkefølge. */
export function listSharedListOwners(viewer: number, db: Db = getDb()): Result<SharedListsOwner[]> {
  const shares = listSharesWithMe(viewer, db);
  if (!shares.ok) return shares;
  return ok(
    shares.value
      .filter((share) => share.status === "accepted")
      .map((share) => ({
        ownerId: share.ownerId,
        email: share.email,
        lists: listShoppingLists(db, share.ownerId),
      })),
  );
}
