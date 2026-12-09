/**
 * Lager for egne bilder (Story 7.5, AD-5). Bildene er allerede behandlet (WebP, uten metadata)
 * når de kommer hit; lageret bare lagrer, leser og sletter filer etter id. En id er 32
 * heksadesimale tegn; alt annet avvises, så en id aldri kan peke utenfor bildemappen.
 */
export type StoredPhoto = { id: string; modifiedMs: number };

export type PhotoStore = {
  /** Lagrer et behandlet bilde og gir den nye id-en. */
  save(webp: Uint8Array): Promise<string>;
  /** Bildet, eller `null` når id-en er ugyldig eller fila ikke finnes. */
  read(id: string): Promise<Uint8Array | null>;
  /** Sletter bildet; ugyldig id eller manglende fil gjør ingenting. */
  remove(id: string): Promise<void>;
  /** Alle lagrede bilder, til oppryddingen. */
  list(): Promise<StoredPhoto[]>;
};

export const PHOTO_ID_PATTERN = /^[0-9a-f]{32}$/;

export function isPhotoId(value: unknown): value is string {
  return typeof value === "string" && PHOTO_ID_PATTERN.test(value);
}
