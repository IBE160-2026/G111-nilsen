import Image from "next/image";
import Link from "next/link";
import { setFavorite } from "@/app/oppskrift/[id]/actions";
import type { RecipeSummary } from "@/domain";
import { labelMessages, ratingMessages } from "@/lib/messages";
import { sourceLabel } from "@/lib/source-label";
import FavoriteButton from "./FavoriteButton";
import RecipeTime from "./RecipeTime";
import styles from "./RecipeCard.module.css";

/**
 * Oppskriftskort i Samlingen, i mapper og i Favoritter (UX-DR10): tittel, kilde, mappenavn og tid
 * (Story 6.2).
 * Selve kortet er én lenke til oppskriften. Hjertet (Story 3.4, UX-DR11) er en søsken til
 * lenken, aldri inni den, og står øverst til høyre; det er plass til det i kortet, så tittel
 * og meta ikke havner under. Tabrekkefølge: lenke, så hjerte.
 * `showFolder={false}` utelater mappenavnet på mappesiden, der det er likt på alle kort.
 * Har oppskriften et eget bilde (Story 7.6), står et lite utsnitt mellom teksten og hjertet. Det
 * er pynt (tittelen står i lenken), så det har tom alt-tekst.
 */
export default function RecipeCard({
  recipe,
  showFolder = true,
}: {
  recipe: RecipeSummary;
  showFolder?: boolean;
}) {
  return (
    <div className={styles.root}>
      <Link href={`/oppskrift/${recipe.id}`} className={styles.card}>
        <div className={styles.text}>
          <h2 className={styles.title}>{recipe.title}</h2>
          <p className={styles.meta}>
            <span>{sourceLabel(recipe)}</span>
            {showFolder && recipe.folderName !== null ? (
              <>
                {" · "}
                <span>{recipe.folderName}</span>
              </>
            ) : null}
            {recipe.rating != null ? (
              <>
                {" · "}
                <span role="img" aria-label={ratingMessages.summary(recipe.rating)}>
                  {"★".repeat(recipe.rating)}
                  {"☆".repeat(5 - recipe.rating)}
                </span>
              </>
            ) : null}
            {recipe.totalMinutes != null ? (
              <>
                {" · "}
                <RecipeTime minutes={recipe.totalMinutes} inline />
              </>
            ) : null}
          </p>
          {recipe.labels !== undefined && recipe.labels.length > 0 ? (
            <ul role="list" className={styles.labels} aria-label={labelMessages.heading}>
              {recipe.labels.map((label) => (
                <li key={label} className={styles.label}>
                  {label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {recipe.photoId ? (
          <span className={styles.thumbnail}>
            <Image
              src={`/bilde/${recipe.photoId}?storrelse=liten`}
              alt=""
              fill
              sizes="104px"
              unoptimized
              className={styles.thumbnailImage}
            />
          </span>
        ) : null}
      </Link>
      <FavoriteButton
        className={styles.favorite}
        title={recipe.title}
        isFavorite={recipe.isFavorite}
        onSetFavorite={setFavorite.bind(null, recipe.id)}
      />
    </div>
  );
}
