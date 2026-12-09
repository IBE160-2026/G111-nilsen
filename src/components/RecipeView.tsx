import Link from "next/link";
import {
  applyTranslation,
  looksEnglish,
  translationFits,
  withAppliedSuggestions,
  type Folder,
  type Recipe,
} from "@/domain";
import {
  applySuggestion,
  changeOriginalServings,
  fetchTimeFromSource,
  markCookedToday,
  undoCookedToday,
  addLabel,
  moveToFolder,
  moveToNewFolder,
  removeLabel,
  removeRecipe,
  removeSuggestion,
  rememberServings,
  requestSuggestions,
  copyRecipeToVariant,
  saveFitsFor,
  saveRating,
  saveNotes,
  saveRecipe,
  setFavorite,
  copySharedToMine,
  removePhoto,
  showTranslation,
  translateToNorwegian,
  uploadPhoto,
} from "@/app/oppskrift/[id]/actions";
import { editRecipeMessages, recipeYieldMessages, sourceLinkMessages } from "@/lib/messages";
import { sourceLabel } from "@/lib/source-label";
import { sourceMessages } from "@/lib/messages";
import { isHttpUrl } from "@/lib/source-url";
import CookingMode from "./CookingMode";
import FetchTimeButton from "./FetchTimeButton";
import IngredientList from "./IngredientList";
import CopyVariantButton from "./CopyVariantButton";
import PhotoControls from "./PhotoControls";
import PrintButton from "./PrintButton";
import RecipePhoto from "./RecipePhoto";
import RecipeLabels from "./RecipeLabels";
import RecipeRating from "./RecipeRating";
import SharedRecipeBanner from "./SharedRecipeBanner";
import RecipeNotes from "./RecipeNotes";
import RecipeTime from "./RecipeTime";
import ToolbarMore from "./ToolbarMore";
import TranslationBar from "./TranslationBar";
import { loginHref } from "./LoginRequired";
import RecipeActions from "./RecipeActions";
import { SelectedServingsProvider } from "./SelectedServings";
import StepList from "./StepList";
import SuggestionsSection from "./SuggestionsSection";
import styles from "./RecipeView.module.css";

/**
 * Oppskriften i fast format (FR-5, UX-DR15): tittel, kilde, porsjonsvelger,
 * ingredienser per seksjon og nummererte steg. Serverkomponent; porsjonsvelger og
 * skalering ligger i klientkomponenten `IngredientList`, og stegene (med avkrysning) i
 * klientkomponenten `StepList`. Fra 768 px står
 * porsjonsvelger og ingredienser til venstre og stegene til høyre, med forslagene
 * (`SuggestionsSection`, Story 4.1) under begge; på smal skjerm står forslagene mellom
 * ingrediensene og stegene (UX). Nederst står
 * lagre-linjen (`RecipeActions`, Story 3.2); Server Actions bindes til oppskriftens id her.
 * `folders` er mappene å velge mellom i «Lagre i mappe» (Story 3.3); oppskriftens egen mappe er
 * `recipe.folderId`.
 */
export default function RecipeView({
  recipe,
  folders,
  signedIn = true,
  sharedBy,
}: {
  recipe: Recipe;
  folders: Folder[];
  /** `false` uten innlogging: lagre-linjen viser «Logg inn for å lagre» (Story 5.13). */
  signedIn?: boolean;
  /**
   * E-posten til eieren når oppskriften kommer fra en delt samling (Story 6.19). Da vises den
   * uten endreknapper, bare med «Kopier til min samling».
   */
  sharedBy?: string;
}) {
  const readOnly = sharedBy !== undefined;
  // Norsk oversettelse (Story 6.36b): tittel, ingredienser og steg byttes ut ved visning; originalen
  // og redigeringen er uendret. Passer ikke oversettelsen lenger, vises originalen.
  const translation = recipe.translation ?? null;
  const translationUsable = translation !== null && translationFits(recipe, translation);
  const norwegian = translation !== null && translationUsable && translation.active;
  const view = norwegian ? applyTranslation(recipe, translation) : recipe;
  const showTranslationBar = !readOnly && (translationUsable || looksEnglish(recipe));
  // «Hentet fra Tine» når kilden er kjent; «Lagt inn selv» står som den er (Story 6.35b).
  const source = sourceLabel(recipe);
  const sourceText = source === sourceMessages.manual ? source : sourceMessages.fetchedFrom(source);
  // Forslag som er tatt i bruk vises i listene, merket «Forslag» (Story 5.11); originalen endres ikke.
  const shown = withAppliedSuggestions(view.ingredients, view.steps, recipe.suggestions);
  return (
    <SelectedServingsProvider>
      <article className={styles.root}>
        {sharedBy !== undefined ? (
          <SharedRecipeBanner email={sharedBy} onCopy={copySharedToMine.bind(null, recipe.id)} />
        ) : null}
        {recipe.photoId ? <RecipePhoto photoId={recipe.photoId} title={view.title} /> : null}
        <header className={styles.header}>
          <h1 className={styles.title}>{view.title}</h1>
          <p className={styles.meta}>
            {recipe.sourceUrl !== null && isHttpUrl(recipe.sourceUrl) ? (
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.source}
                aria-label={`${sourceText}, ${sourceLinkMessages.opensSuffix}`}
              >
                {sourceText}
              </a>
            ) : (
              sourceText
            )}
            {recipe.yieldNote ? (
              <>
                <span aria-hidden="true">{" · "}</span>
                {recipeYieldMessages.shown(recipe.yieldNote)}
              </>
            ) : null}
            {recipe.totalMinutes != null ? (
              <>
                <span aria-hidden="true">{" · "}</span>
                <RecipeTime minutes={recipe.totalMinutes} inline />
              </>
            ) : recipe.sourceUrl !== null && isHttpUrl(recipe.sourceUrl) ? (
              <span data-print="hide">
                <span aria-hidden="true">{" · "}</span>
                <FetchTimeButton onFetch={fetchTimeFromSource.bind(null, recipe.id)} />
              </span>
            ) : null}
          </p>
          {/* Verktøylinjen (Story 7.4): kokemodus som hovedknapp, resten som like, mindre knapper. */}
          <div className={styles.toolbar}>
            <CookingMode
              title={view.title}
              steps={shown.steps}
              ingredients={shown.ingredients}
              originalServings={recipe.originalServings}
              selectedServings={recipe.selectedServings}
            />
            {readOnly ? null : (
              <Link
                href={`/oppskrift/${recipe.id}/rediger`}
                className={styles.edit}
                data-print="hide"
                aria-label={`${editRecipeMessages.editLink} ${recipe.title}`}
              >
                {editRecipeMessages.editLink}
              </Link>
            )}
            {/* Eget bilde (Story 7.5): bare på egne, lagrede oppskrifter. */}
            {signedIn && !readOnly && recipe.savedAt !== null ? (
              <span data-print="hide" className={styles.toolbarItem}>
                <PhotoControls
                  hasPhoto={Boolean(recipe.photoId)}
                  onUpload={uploadPhoto.bind(null, recipe.id)}
                  onRemove={removePhoto.bind(null, recipe.id)}
                />
              </span>
            ) : null}
            {/* Sjeldnere handlinger i «Mer», så linjen holder seg kort på mobil. */}
            <span data-print="hide" className={styles.toolbarItem}>
              <ToolbarMore>
                {recipe.savedAt !== null && !readOnly ? (
                  <CopyVariantButton
                    title={recipe.title}
                    onCopy={copyRecipeToVariant.bind(null, recipe.id)}
                  />
                ) : null}
                <PrintButton title={view.title} />
              </ToolbarMore>
            </span>
          </div>
          {showTranslationBar ? (
            <TranslationBar
              hasTranslation={translationUsable}
              norwegian={norwegian}
              onTranslate={translateToNorwegian.bind(null, recipe.id)}
              onShow={showTranslation.bind(null, recipe.id)}
            />
          ) : null}
        </header>

        <div className={styles.columns}>
          <div className={styles.ingredients}>
            <IngredientList
              key={`ingredienser-${recipe.id}-${recipe.updatedAt}`}
              ingredients={shown.ingredients}
              originalServings={recipe.originalServings}
              selectedServings={recipe.selectedServings}
              onOriginalServingsChange={changeOriginalServings.bind(null, recipe.id)}
              // Egne oppskrifter uten antall (en kake, «ca. 12 boller») spørres det ikke om.
              askOriginalServings={recipe.sourceUrl !== null}
              // Valgt antall huskes bare for oppskrifter i samlingen.
              onServingsChange={
                recipe.savedAt !== null ? rememberServings.bind(null, recipe.id) : undefined
              }
            />
          </div>

          {/* Uten steg lages ingen tom rute, så rutenettet ikke får ekstra mellomrom. */}
          {shown.steps.length > 0 || shown.tips.length > 0 ? (
            <div className={styles.steps}>
              <StepList
                key={`steg-${recipe.id}-${recipe.updatedAt}`}
                steps={shown.steps}
                tips={shown.tips}
              />
            </div>
          ) : null}

          {/* Notater og «sist laget» bare for lagrede oppskrifter (Story 6.3), og ikke i en delt samling. */}
          {recipe.savedAt !== null && !readOnly ? (
            <div className={styles.notes} data-print="hide">
              <RecipeRating
                key={`vurdering-${recipe.id}`}
                rating={recipe.rating ?? null}
                onSave={saveRating.bind(null, recipe.id)}
              />
              <RecipeLabels
                key={`merkelapper-${recipe.id}`}
                labels={recipe.labels ?? []}
                onAdd={addLabel.bind(null, recipe.id)}
                onRemove={removeLabel.bind(null, recipe.id)}
              />
              <RecipeNotes
                key={`notater-${recipe.id}`}
                notes={recipe.notes ?? null}
                fitsFor={recipe.fitsFor ?? null}
                lastCookedAt={recipe.lastCookedAt ?? null}
                cookedCount={recipe.cookedCount ?? 0}
                onSaveNotes={saveNotes.bind(null, recipe.id)}
                onSaveFitsFor={saveFitsFor.bind(null, recipe.id)}
                onCooked={markCookedToday.bind(null, recipe.id)}
                onUndoCooked={undoCookedToday.bind(null, recipe.id)}
              />
            </div>
          ) : null}

          {readOnly ? null : (
            <div className={styles.suggestions} data-print="hide">
              <SuggestionsSection
                key={`forslag-${recipe.id}`}
                onRequest={requestSuggestions.bind(null, recipe.id)}
                applied={recipe.suggestions}
                onApply={applySuggestion.bind(null, recipe.id)}
                onRemove={removeSuggestion.bind(null, recipe.id)}
              />
            </div>
          )}
        </div>

        {readOnly ? null : (
          <div data-print="hide">
            <RecipeActions
              title={recipe.title}
              saved={recipe.savedAt !== null}
              onSave={saveRecipe.bind(null, recipe.id)}
              onDelete={removeRecipe.bind(null, recipe.id)}
              folders={folders}
              folderId={recipe.folderId}
              onMoveToFolder={moveToFolder.bind(null, recipe.id)}
              onMoveToNewFolder={moveToNewFolder.bind(null, recipe.id)}
              isFavorite={recipe.isFavorite}
              onSetFavorite={setFavorite.bind(null, recipe.id)}
              loginHref={signedIn ? undefined : loginHref(`/oppskrift/${recipe.id}`)}
              totalMinutes={recipe.totalMinutes ?? null}
            />
          </div>
        )}
      </article>
    </SelectedServingsProvider>
  );
}
