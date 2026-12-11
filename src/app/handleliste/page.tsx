import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import SavedLists from "@/components/SavedLists";
import ShoppingList from "@/components/ShoppingList";
import { shoppingMessages, weekMessages } from "@/lib/messages";
import { addDays, formatWeek, isIsoDate, isoWeekNumber } from "@/domain";
import {
  listChecks,
  listWeek,
  weekShoppingSelection,
  weekStart,
} from "@/server/services/meal-plan-service";
import { listPantry } from "@/server/services/pantry-service";
import { listShoppingRecipes } from "@/server/services/recipe-service";
import { listSharesIShare } from "@/server/services/share-service";
import {
  canUseListsOf,
  getSavedList,
  listSavedListChecks,
  listSavedLists,
  listSharedListOwners,
} from "@/server/services/shopping-list-service";
import SharedShoppingLists from "@/components/SharedShoppingLists";
import { currentUserId } from "@/server/session";
import LoginRequired from "@/components/LoginRequired";
import {
  addToPantry,
  clearPantryItems,
  deleteShoppingList,
  fetchChecks,
  removeFromPantry,
  saveSharedShoppingList,
  saveShoppingList,
  setListItemChecked,
  setWeekItemChecked,
} from "./actions";
import listStyles from "../list-page.module.css";
import weekStyles from "../ukemeny/page.module.css";

export const metadata: Metadata = { title: shoppingMessages.heading };

type SearchParams = Promise<{
  uke?: string | string[];
  liste?: string | string[];
  eier?: string | string[];
}>;

/**
 * Handleliste, `/handleliste` (Story 5.7). Overskriften står utenfor Suspense; oppskriftene
 * leses inne i grensen, etter `connection()`, som i Oppskrifter. Uten valg er listen for denne
 * uka og bygges av ukemenyen (Story 6.4, 6.4g); `?uke=ÅÅÅÅ-MM-DD` velger en annen uke og
 * `?liste=` åpner en lagret handleliste. `?eier=` åpner handlelistene til en som deler samlingen
 * med brukeren (Story 7.14).
 */
export default function HandlelistePage({
  searchParams = Promise.resolve({}),
}: { searchParams?: SearchParams } = {}) {
  return (
    <div className={listStyles.root}>
      <h1>{shoppingMessages.heading}</h1>
      <Suspense fallback={<p className={listStyles.loading}>{shoppingMessages.loading}</p>}>
        <ShoppingLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ShoppingLoader({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { uke, liste, eier } = await searchParams;
  const userId = await currentUserId();
  const listId = typeof liste === "string" && /^\d{1,15}$/.test(liste) ? Number(liste) : null;
  const ownerParam = typeof eier === "string" && /^\d{1,15}$/.test(eier) ? Number(eier) : null;
  if (userId === null) {
    const query = new URLSearchParams();
    if (ownerParam !== null) query.set("eier", String(ownerParam));
    if (listId !== null) query.set("liste", String(listId));
    else if (isIsoDate(uke)) query.set("uke", uke);
    const next = query.size > 0 ? `/handleliste?${query.toString()}` : "/handleliste";
    return <LoginRequired next={next} />;
  }

  const sharedOwners = listSharedListOwners(userId);
  if (!sharedOwners.ok)
    throw new Error(`${shoppingMessages.loadFailed} (${sharedOwners.error.kind})`);

  // Hvem listen tilhører: brukeren selv, eller en som deler samlingen (Story 7.14).
  let ownerId = userId;
  let ownerEmail: string | null = null;
  let ownerMissing = false;
  if (ownerParam !== null && ownerParam !== userId) {
    const owner = sharedOwners.value.find((entry) => entry.ownerId === ownerParam);
    if (owner && canUseListsOf(userId, ownerParam)) {
      ownerId = ownerParam;
      ownerEmail = owner.email;
    } else {
      ownerMissing = true;
    }
  }
  const shared = ownerId !== userId;
  const ownerArg = shared ? ownerId : null;
  const ownerQuery = shared ? `eier=${ownerId}&` : "";

  const result = listShoppingRecipes(ownerId);
  // Feil vises av error.tsx; en tom liste skal aldri skjule en databasefeil.
  if (!result.ok) throw new Error(`${shoppingMessages.loadFailed} (${result.error.kind})`);

  const pantry = listPantry(userId);
  if (!pantry.ok) throw new Error(`${shoppingMessages.loadFailed} (${pantry.error.kind})`);

  const saved = listSavedLists(userId);
  if (!saved.ok) throw new Error(`${shoppingMessages.loadFailed} (${saved.error.kind})`);

  if (result.value.length === 0 && !shared) {
    return (
      <>
        {ownerMissing ? (
          <p role="alert" className={listStyles.loading}>
            {shoppingMessages.sharedNotFound}
          </p>
        ) : null}
        <EmptyState
          title={shoppingMessages.emptyTitle}
          description={shoppingMessages.emptyDescription}
          action={{ href: "/oppskrifter", label: shoppingMessages.emptyAction }}
        />
        <SharedShoppingLists owners={sharedOwners.value} />
      </>
    );
  }

  // Eieren får vite hvem som ser og krysser av i de samme listene.
  const sharesIShare = shared ? null : listSharesIShare(userId);
  const sharedWith =
    sharesIShare?.ok === true
      ? sharesIShare.value.filter((share) => share.status === "accepted").map((s) => s.email)
      : [];

  let selection: Record<number, number> = {};
  let monday: string | null = null;
  let checks: string[] = [];
  let openList: { id: number; name: string } | null = null;
  let notFound = false;
  let weekMeals = 0;

  if (listId !== null) {
    const found = getSavedList(ownerId, listId);
    if (found.ok) {
      openList = { id: found.value.id, name: found.value.name };
      selection = Object.fromEntries(
        found.value.items.map((item) => [item.recipeId, item.servings]),
      );
      const listChecks = listSavedListChecks(ownerId, found.value.id);
      if (!listChecks.ok)
        throw new Error(`${shoppingMessages.loadFailed} (${listChecks.error.kind})`);
      checks = listChecks.value;
    } else if (found.error.kind === "not_found") {
      notFound = true;
    } else {
      throw new Error(`${shoppingMessages.loadFailed} (${found.error.kind})`);
    }
  }
  if (openList === null) {
    // Uten valgt liste er handlelisten for en uke (som standard denne uka) og følger ukemenyen.
    monday = weekStart(isIsoDate(uke) ? uke : undefined);
    const week = listWeek(ownerId, monday);
    if (!week.ok) throw new Error(`${shoppingMessages.loadFailed} (${week.error.kind})`);
    weekMeals = week.value.length;
    selection = weekShoppingSelection(week.value);
    const savedChecks = listChecks(ownerId, monday);
    if (!savedChecks.ok)
      throw new Error(`${shoppingMessages.loadFailed} (${savedChecks.error.kind})`);
    checks = savedChecks.value;
  }

  const checksProp =
    openList !== null
      ? {
          initial: checks,
          onChange: setListItemChecked.bind(null, ownerArg, openList.id),
          poll: fetchChecks.bind(null, ownerArg, { listId: openList.id }),
        }
      : {
          initial: checks,
          onChange: setWeekItemChecked.bind(null, ownerArg, monday!),
          poll: fetchChecks.bind(null, ownerArg, { week: monday! }),
        };

  return (
    <>
      {ownerMissing ? (
        <p role="alert" className={listStyles.loading}>
          {shoppingMessages.sharedNotFound}
        </p>
      ) : null}
      {notFound ? (
        <p role="alert" className={listStyles.loading}>
          {shoppingMessages.listNotFound}
        </p>
      ) : null}
      {shared && ownerEmail !== null ? (
        <p className={listStyles.loading}>
          {shoppingMessages.sharedFrom(ownerEmail)}{" "}
          <Link href="/handleliste">{shoppingMessages.backToOwn}</Link>
        </p>
      ) : null}
      {!shared && sharedWith.length > 0 ? (
        <p className={listStyles.loading}>{shoppingMessages.sharedWith(sharedWith.join(", "))}</p>
      ) : null}
      {monday !== null ? (
        <>
          <nav aria-label={weekMessages.heading} className={weekStyles.weekNav}>
            <Link
              href={`/handleliste?${ownerQuery}uke=${addDays(monday, -7)}`}
              className={weekStyles.navLink}
            >
              ← {weekMessages.previous}
            </Link>
            <p className={weekStyles.week}>{formatWeek(monday)}</p>
            <Link
              href={`/handleliste?${ownerQuery}uke=${addDays(monday, 7)}`}
              className={weekStyles.navLink}
            >
              {weekMessages.next} →
            </Link>
          </nav>
          <p className={listStyles.loading}>
            {weekMeals > 0
              ? weekMessages.fromWeek(formatWeek(monday))
              : shoppingMessages.weekEmptyHint}{" "}
            {shared ? null : (
              <Link href={`/ukemeny?uke=${monday}`}>
                {weekMeals > 0 ? weekMessages.heading : shoppingMessages.planWeek}
              </Link>
            )}
          </p>
        </>
      ) : null}
      {openList !== null ? (
        <p className={listStyles.loading}>
          {shoppingMessages.fromList(openList.name)}{" "}
          {shared ? null : <Link href="/handleliste">{shoppingMessages.heading}</Link>}
        </p>
      ) : null}
      <ShoppingList
        key={`${ownerId}-${openList !== null ? `liste-${openList.id}` : `uke-${monday}`}`}
        recipes={result.value}
        pantry={pantry.value}
        onAddPantry={addToPantry}
        onRemovePantry={removeFromPantry}
        onClearPantry={clearPantryItems}
        onSaveList={shared ? saveSharedShoppingList.bind(null, ownerId) : saveShoppingList}
        listName={openList !== null ? openList.name : `Uke ${isoWeekNumber(monday!)}`}
        initialSelection={selection}
        savedChecks={checksProp}
      />
      <SavedLists
        lists={saved.value}
        currentId={shared ? null : (openList?.id ?? null)}
        onDelete={deleteShoppingList}
      />
      <SharedShoppingLists
        owners={sharedOwners.value}
        current={shared ? { ownerId, listId: openList?.id ?? null } : null}
      />
    </>
  );
}
