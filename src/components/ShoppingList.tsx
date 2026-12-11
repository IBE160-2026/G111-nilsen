"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  buildShoppingList,
  capitalizeFirst,
  capitalizeName,
  splitByPantry,
  type PantryItem,
  type ShoppingRecipe,
  type UnitSystem,
} from "@/domain";
import type { ActionResult, PantryActionResult } from "@/app/_shared/action-result";
import type { SaveListResult } from "@/app/handleliste/actions";
import { fallbackMessage, pantryMessages as p, shoppingMessages as m } from "@/lib/messages";
import { writeOfflineList } from "@/lib/offline-list";
import { isSelectedServings, LIMITS } from "@/lib/recipe-input";
import UnitChoice from "./UnitChoice";
import CheckRow from "./CheckRow";
import ConfirmDialog from "./ConfirmDialog";
import styles from "./ShoppingList.module.css";

/** Antallet en oppskrift starter på: sist valgt, ellers antallet den er skrevet for, ellers `null`. */
/** Små bokstaver uten aksenter og overflødig mellomrom, så «Crème» finnes med «creme». */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function startServings(recipe: ShoppingRecipe): number | null {
  if (isSelectedServings(recipe.selectedServings)) return recipe.selectedServings;
  const original = recipe.originalServings;
  return original !== null && Number.isInteger(original) && original >= LIMITS.servingsMin
    ? original
    : null;
}

/**
 * Handleliste (Story 5.7): velg oppskrifter og antall porsjoner, så slås ingrediensene sammen til
 * én liste som kan krysses av i butikken. Valg og avkrysninger er tilstand i nettleseren og
 * nullstilles når man forlater siden (de lagres ikke), unntatt avkrysninger i en lagret uke og
 * «Har hjemme», som lagres. Oppskriftene kan søkes etter.
 */
type Props = {
  recipes: readonly ShoppingRecipe[];
  /** Det brukeren har hjemme, lest fra databasen. */
  pantry?: readonly PantryItem[];
  /** Legger til noe hjemme (Server Action). Uten den vises ikke «Har hjemme». */
  onAddPantry?: (name: string) => Promise<PantryActionResult>;
  /** Tar noe ut av «Har hjemme» (Server Action). */
  onRemovePantry?: (id: number) => Promise<ActionResult>;
  /** Tømmer «Har hjemme» (Server Action); uten den vises ikke «Tøm listen». */
  onClearPantry?: () => Promise<ActionResult>;
  /** Lagrer valgte oppskrifter og porsjoner som en liste med navn (Story 6.4g); uten den vises ikke «Lagre handlelisten». */
  onSaveList?: (input: {
    name: string;
    items: { recipeId: number; servings: number }[];
  }) => Promise<SaveListResult>;
  /** Navnet som står i feltet fra start: «Uke 46», eller navnet på den lagrede listen som er åpnet. */
  listName?: string;
  /** Oppskrifter som er valgt fra start, med antall porsjoner (fra ukemenyen, Story 6.4). */
  initialSelection?: Readonly<Record<number, number>>;
  /**
   * Avkrysninger som huskes: for en uke i ukemenyen (Story 6.4c) eller en lagret liste (Story
   * 7.14). Uten den huskes de ikke. Med `poll` hentes avkrysningene på nytt hvert 5. sekund mens
   * fanen er synlig, så det den andre krysser av i en delt liste, kommer fram av seg selv.
   */
  savedChecks?: {
    initial: readonly string[];
    onChange: (key: string, checked: boolean) => Promise<ActionResult>;
    poll?: () => Promise<readonly string[] | null>;
  };
};

/** Hvor ofte avkrysningene hentes på nytt (Story 7.14). */
export const CHECKS_POLL_MS = 5000;

export default function ShoppingList({
  recipes,
  pantry: initialPantry = [],
  onAddPantry,
  onRemovePantry,
  onClearPantry,
  initialSelection = {},
  savedChecks,
  onSaveList,
  listName = "",
}: Props) {
  const id = useId();
  const [picked, setPicked] = useState<ReadonlySet<number>>(
    () => new Set(recipes.filter((recipe) => recipe.id in initialSelection).map((r) => r.id)),
  );
  const [servings, setServings] = useState<Record<number, number | null>>(() =>
    Object.fromEntries(
      recipes.map((recipe) => {
        const chosen = initialSelection[recipe.id];
        return [
          recipe.id,
          startServings(recipe) !== null && isSelectedServings(chosen)
            ? chosen
            : startServings(recipe),
        ];
      }),
    ),
  );
  const [system, setSystem] = useState<UnitSystem>("original");
  const [checked, setChecked] = useState<ReadonlySet<string>>(
    () => new Set(savedChecks?.initial ?? []),
  );
  // Avkrysninger som er sendt, men ikke bekreftet ennå; de overskrives ikke av en henting.
  const pendingChecks = useRef(new Map<string, boolean>());
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [name, setName] = useState(listName);
  const [saveError, setSaveError] = useState("");
  const [saveInfo, setSaveInfo] = useState("");
  const [saving, setSaving] = useState(false);
  // Nytt tall gir nye (ukontrollerte) antallfelt, så de også nullstilles.
  const [formKey, setFormKey] = useState(0);
  const [pantry, setPantry] = useState<readonly PantryItem[]>(initialPantry);
  const [pantryName, setPantryName] = useState("");
  const [pantryError, setPantryError] = useState("");
  const [pantryPending, setPantryPending] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);

  // Siden kan holdes igjen i bakgrunnen når man går videre (Activity); da kjøres opprydningen under.
  // Valg og avkrysninger som ikke er lagret nullstilles, så listen er tom når man kommer tilbake.
  useEffect(
    () => () => {
      setPicked(
        new Set(recipes.filter((recipe) => recipe.id in initialSelection).map((r) => r.id)),
      );
      setServings(
        Object.fromEntries(
          recipes.map((recipe) => {
            const chosen = initialSelection[recipe.id];
            return [
              recipe.id,
              startServings(recipe) !== null && isSelectedServings(chosen)
                ? chosen
                : startServings(recipe),
            ];
          }),
        ),
      );
      setSystem("original");
      setChecked(new Set(savedChecks?.initial ?? []));
      setQuery("");
      setName(listName);
      setSaveError("");
      setSaveInfo("");
      setStatus("");
      setFormKey((key) => key + 1);
    },
    // Bare ved montering og når siden skjules; de nyeste verdiene leses fra den siste visningen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const needle = normalize(query);
  const visibleRecipes = useMemo(
    () =>
      recipes.filter(
        (recipe) =>
          needle === "" || picked.has(recipe.id) || normalize(recipe.title).includes(needle),
      ),
    [recipes, picked, needle],
  );
  const matchCount = useMemo(
    () => recipes.filter((recipe) => normalize(recipe.title).includes(needle)).length,
    [recipes, needle],
  );

  const allItems = useMemo(
    () =>
      buildShoppingList(
        recipes
          .filter((recipe) => picked.has(recipe.id))
          .map((recipe) => ({ recipe, servings: servings[recipe.id] ?? null })),
        system,
      ),
    [recipes, picked, servings, system],
  );
  const { toBuy: items, atHome } = useMemo(
    () => splitByPantry(allItems, pantry),
    [allItems, pantry],
  );

  // Delt handleliste (Story 7.14): hent avkrysningene på nytt mens fanen er synlig.
  const poll = savedChecks?.poll;
  useEffect(() => {
    if (!poll) return;
    let active = true;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      poll().then(
        (keys) => {
          if (!active || keys === null) return;
          setChecked((previous) => {
            const next = new Set(keys);
            for (const [key, value] of pendingChecks.current) {
              if (value) next.add(key);
              else next.delete(key);
            }
            const same = next.size === previous.size && [...next].every((key) => previous.has(key));
            return same ? previous : next;
          });
        },
        () => undefined,
      );
    }, CHECKS_POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [poll]);

  // Handlelisten uten nett (Story 6.17): et utdrag av det som skal kjøpes og avkrysningene lagres i
  // nettleseren, så «Du er frakoblet»-siden kan vise listen i butikken.
  useEffect(() => {
    // En tom liste (ingenting valgt ennå) overskriver ikke den lagrede; den slettes ved utlogging.
    if (items.length === 0) return;
    writeOfflineList({
      version: 1,
      title: name,
      savedAt: new Date().toISOString(),
      items: items.map((item) => ({
        key: item.key,
        text: capitalizeName(item.text, item.name),
        from: item.recipes.join(", "),
      })),
      checked: items.filter((item) => checked.has(item.key)).map((item) => item.key),
    });
  }, [items, checked, name]);

  async function addPantry(name: string): Promise<boolean> {
    if (!onAddPantry || pantryPending) return false;
    setPantryPending(true);
    setPantryError("");
    try {
      const result = await onAddPantry(name);
      if (!result.ok) {
        setPantryError(result.message);
        return false;
      }
      setPantry((previous) =>
        previous.some((entry) => entry.id === result.item.id)
          ? previous
          : [...previous, result.item].sort((a, b) => a.name.localeCompare(b.name, "nb")),
      );
      setStatus(p.added(result.item.name));
      return true;
    } catch (error) {
      console.error("Kunne ikke legge til i «Har hjemme»", error);
      setPantryError(`${fallbackMessage.title} ${fallbackMessage.body}`);
      return false;
    } finally {
      setPantryPending(false);
    }
  }

  async function removePantry(entry: PantryItem) {
    if (!onRemovePantry || pantryPending) return;
    setPantryPending(true);
    setPantryError("");
    try {
      const result = await onRemovePantry(entry.id);
      if (!result.ok) {
        setPantryError(result.message);
        return;
      }
      setPantry((previous) => previous.filter((other) => other.id !== entry.id));
      setStatus(p.removed(entry.name));
    } catch (error) {
      console.error("Kunne ikke ta ut av «Har hjemme»", error);
      setPantryError(`${fallbackMessage.title} ${fallbackMessage.body}`);
    } finally {
      setPantryPending(false);
    }
  }

  async function clearAllPantry() {
    if (!onClearPantry || pantryPending) return;
    setPantryPending(true);
    setPantryError("");
    try {
      const result = await onClearPantry();
      if (!result.ok) {
        setPantryError(result.message);
        return;
      }
      setPantry([]);
      setStatus(p.cleared);
    } catch (error) {
      console.error("Kunne ikke tømme «Har hjemme»", error);
      setPantryError(`${fallbackMessage.title} ${fallbackMessage.body}`);
    } finally {
      setPantryPending(false);
      setConfirmingClear(false);
    }
  }

  async function saveList() {
    if (!onSaveList || saving) return;
    const chosen = recipes
      .filter((recipe) => picked.has(recipe.id))
      .map((recipe) => ({ recipeId: recipe.id, servings: servings[recipe.id] ?? null }));
    if (chosen.length === 0) {
      setSaveError(m.saveNothing);
      return;
    }
    // Oppskrifter uten antall (ikke skrevet for et antall) lagres med 1; antallet brukes ikke for dem.
    const withServings = chosen.map((entry) => ({
      recipeId: entry.recipeId,
      servings: entry.servings ?? 1,
    }));
    setSaving(true);
    setSaveError("");
    setSaveInfo("");
    try {
      const result = await onSaveList({ name, items: withServings });
      if (!result.ok) {
        setSaveError(result.message);
        return;
      }
      setName(result.name);
      setSaveInfo(m.saved(result.name));
    } catch (error) {
      console.error("Kunne ikke lagre handlelisten", error);
      setSaveError(`${fallbackMessage.title} ${fallbackMessage.body}`);
    } finally {
      setSaving(false);
    }
  }

  function togglePicked(recipeId: number) {
    setStatus("");
    setPicked((previous) => {
      const next = new Set(previous);
      if (!next.delete(recipeId)) next.add(recipeId);
      return next;
    });
  }
  function toggleChecked(key: string) {
    const nowChecked = !checked.has(key);
    const apply = (value: boolean) =>
      setChecked((previous) => {
        const next = new Set(previous);
        if (value) next.add(key);
        else next.delete(key);
        return next;
      });
    apply(nowChecked);
    if (!savedChecks) return;
    pendingChecks.current.set(key, nowChecked);
    // Lagres uten å vente; feiler det, rulles avkrysningen tilbake og Ida får beskjed.
    savedChecks.onChange(key, nowChecked).then(
      (result) => {
        pendingChecks.current.delete(key);
        if (!result.ok) {
          apply(!nowChecked);
          setStatus(result.message);
        }
      },
      (error: unknown) => {
        pendingChecks.current.delete(key);
        console.error("Kunne ikke lagre avkrysningen", error);
        apply(!nowChecked);
        setStatus(`${fallbackMessage.title} ${fallbackMessage.body}`);
      },
    );
  }
  function changeServings(recipeId: number, text: string) {
    const value = Number(text.replace(",", "."));
    // Ugyldig inntasting beholder forrige verdi (som porsjonsvelgeren).
    if (text.trim() !== "" && isSelectedServings(value)) {
      setServings((previous) => ({ ...previous, [recipeId]: value }));
    }
  }

  async function copy() {
    const text = items
      .filter((item) => !checked.has(item.key))
      .map((item) => `- ${capitalizeName(item.text, item.name)}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setStatus(m.copied);
    } catch {
      setStatus(m.copyFailed);
    }
  }

  return (
    <div className={styles.root}>
      <section aria-labelledby={`${id}-velg`} className={styles.card}>
        <h2 id={`${id}-velg`}>{m.pickHeading}</h2>
        <div className={styles.search}>
          <label htmlFor={`${id}-sok`}>{m.searchLabel}</label>
          <input
            id={`${id}-sok`}
            type="search"
            className={styles.searchField}
            placeholder={m.searchPlaceholder}
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {needle !== "" ? (
          <p role="status" className={styles.hint}>
            {matchCount === 0 ? m.searchNoMatch(query.trim()) : m.searchCount(matchCount)}
          </p>
        ) : null}
        <ul role="list" className={styles.recipes}>
          {visibleRecipes.map((recipe) => {
            const isPicked = picked.has(recipe.id);
            const current = servings[recipe.id] ?? null;
            return (
              <li key={recipe.id} className={styles.recipe}>
                <label className={styles.pick}>
                  <input
                    type="checkbox"
                    checked={isPicked}
                    onChange={() => togglePicked(recipe.id)}
                  />
                  <span>{recipe.title}</span>
                </label>
                {isPicked && current !== null ? (
                  <label className={styles.servings}>
                    <span aria-hidden="true">{m.servingsLabel}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={LIMITS.selectedServingsMin}
                      max={LIMITS.servingsMax}
                      step={0.5}
                      className={styles.number}
                      aria-label={m.servingsFor(recipe.title)}
                      key={formKey}
                      defaultValue={current}
                      onChange={(event) => changeServings(recipe.id, event.target.value)}
                    />
                  </label>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {onSaveList ? (
        <section aria-labelledby={`${id}-lagre`} className={styles.card}>
          <h2 id={`${id}-lagre`}>{m.saveHeading}</h2>
          <p className={styles.hint}>{m.saveHint}</p>
          <div className={styles.search}>
            <label htmlFor={`${id}-navn`}>{m.saveNameLabel}</label>
            <input
              id={`${id}-navn`}
              type="text"
              className={styles.searchField}
              autoComplete="off"
              maxLength={60}
              value={name}
              aria-invalid={saveError !== "" ? true : undefined}
              aria-describedby={saveError !== "" ? `${id}-lagre-feil` : undefined}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void saveList();
                }
              }}
            />
          </div>
          {saveError !== "" ? (
            <p id={`${id}-lagre-feil`} role="alert" className={styles.error}>
              {saveError}
            </p>
          ) : null}
          <button
            type="button"
            className={styles.saveList}
            aria-disabled={saving ? true : undefined}
            onClick={() => void saveList()}
          >
            {saving ? m.saving : m.saveButton}
          </button>
          <p role="status" aria-live="polite" className={styles.hint}>
            {saveInfo}
          </p>
        </section>
      ) : null}

      <section aria-labelledby={`${id}-liste`} className={styles.card}>
        <h2 id={`${id}-liste`}>{m.listHeading}</h2>
        <UnitChoice value={system} onChange={setSystem} />

        {items.length === 0 ? (
          <p className={styles.hint}>{m.nothingPicked}</p>
        ) : (
          <>
            <p className={styles.count}>{m.count(items.length)}</p>
            <ul role="list" className={styles.items}>
              {items.map((item) => (
                <CheckRow
                  key={item.key}
                  checked={checked.has(item.key)}
                  onToggle={() => toggleChecked(item.key)}
                  action={
                    onAddPantry ? (
                      <button
                        type="button"
                        className={styles.home}
                        aria-label={p.buttonFor(item.name)}
                        aria-disabled={pantryPending ? true : undefined}
                        onClick={() => void addPantry(item.name)}
                      >
                        {p.button}
                      </button>
                    ) : null
                  }
                >
                  <span className={styles.itemText}>{capitalizeName(item.text, item.name)}</span>
                  <span className={styles.from}>
                    {m.fromPrefix} {item.recipes.join(", ")}
                  </span>
                </CheckRow>
              ))}
            </ul>
            <button type="button" className={styles.copy} onClick={() => void copy()}>
              {m.copy}
            </button>
          </>
        )}
        <p role="status" aria-live="polite" className={styles.status}>
          {status}
        </p>
      </section>

      {onAddPantry ? (
        <section aria-labelledby={`${id}-hjemme`} className={styles.card}>
          <h2 id={`${id}-hjemme`}>{p.heading}</h2>
          <p className={styles.hint}>{p.hint}</p>
          <form
            className={styles.pantryForm}
            onSubmit={(event) => {
              event.preventDefault();
              void addPantry(pantryName).then((added) => {
                if (added) setPantryName("");
              });
            }}
          >
            <label htmlFor={`${id}-hjemme-navn`} className={styles.pantryLabel}>
              {p.fieldLabel}
            </label>
            <div className={styles.pantryRow}>
              <input
                id={`${id}-hjemme-navn`}
                type="text"
                autoComplete="off"
                className={styles.pantryInput}
                value={pantryName}
                aria-invalid={pantryError ? true : undefined}
                aria-describedby={pantryError ? `${id}-hjemme-feil` : undefined}
                onChange={(event) => setPantryName(event.target.value)}
              />
              <button
                type="submit"
                className={styles.copy}
                aria-disabled={pantryPending ? true : undefined}
              >
                {p.add}
              </button>
            </div>
            {pantryError ? (
              <p id={`${id}-hjemme-feil`} role="alert" className={styles.error}>
                {pantryError}
              </p>
            ) : null}
          </form>

          {atHome.length > 0 ? <p className={styles.count}>{p.hidden(atHome.length)}</p> : null}
          {pantry.length === 0 ? (
            <p className={styles.hint}>{p.empty}</p>
          ) : (
            <ul role="list" className={styles.pantryList}>
              {pantry.map((entry) => (
                <li key={entry.id} className={styles.pantryItem}>
                  <span>{capitalizeFirst(entry.name)}</span>
                  <button
                    type="button"
                    className={styles.home}
                    aria-label={p.putBackFor(entry.name)}
                    aria-disabled={pantryPending ? true : undefined}
                    onClick={() => void removePantry(entry)}
                  >
                    {p.putBack}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {onClearPantry && pantry.length > 0 ? (
            <button
              type="button"
              className={styles.copy}
              aria-disabled={pantryPending ? true : undefined}
              onClick={() => setConfirmingClear(true)}
            >
              {p.clear}
            </button>
          ) : null}
          <ConfirmDialog
            open={confirmingClear}
            title={p.clearTitle}
            description={p.clearDescription}
            confirmLabel={p.clearConfirm}
            cancelLabel={p.clearCancel}
            pending={pantryPending}
            onConfirm={() => void clearAllPantry()}
            onCancel={() => setConfirmingClear(false)}
          />
        </section>
      ) : null}
    </div>
  );
}
