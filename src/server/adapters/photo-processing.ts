import "server-only";
import sharp from "sharp";
import { appError, err, ok, type Result } from "@/lib/result";

/** Største fil som tas imot (Story 7.5). Server Actions tar imot litt mer (`next.config.ts`). */
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
/** Lengste side på det lagrede bildet. Nok til et bilde over hele bredden på en stor skjerm. */
export const PHOTO_MAX_SIDE = 1600;
/** Største bilde (i piksler) som leses: vern mot «dekompresjonsbomber» som fyller minnet. */
export const PHOTO_MAX_PIXELS = 50_000_000;

export type PhotoFormat = "jpeg" | "png" | "webp";

/**
 * Hva fila faktisk er, ut fra de første bytene (ikke filnavn eller oppgitt type, som klienten
 * bestemmer selv). Bare JPEG, PNG og WebP godtas; SVG, GIF, HEIC og alt annet avvises.
 */
export function sniffPhotoFormat(bytes: Uint8Array): PhotoFormat | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= png.length && png.every((byte, index) => bytes[index] === byte)) {
    return "png";
  }
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

/**
 * Gjør et opplastet bilde klart til lagring (Story 7.5): sjekker type og størrelse, snur det
 * riktig vei etter kameraets orientering, gjør det mindre (lengste side 1600 px) og lagrer det
 * som WebP. Sharp tar ikke med metadata, så EXIF (GPS-posisjon, kamera, tidspunkt) forsvinner.
 * Feil gir `validation` med `photo_empty`, `photo_too_large`, `photo_type` eller `photo_unreadable`.
 */
export async function processPhoto(bytes: Uint8Array): Promise<Result<Uint8Array>> {
  if (bytes.length === 0) return err(appError("validation", "photo_empty"));
  if (bytes.length > PHOTO_MAX_BYTES) return err(appError("validation", "photo_too_large"));
  if (sniffPhotoFormat(bytes) === null) return err(appError("validation", "photo_type"));
  try {
    const webp = await sharp(bytes, {
      limitInputPixels: PHOTO_MAX_PIXELS,
      failOn: "error",
      animated: false,
    })
      .rotate()
      .resize({
        width: PHOTO_MAX_SIDE,
        height: PHOTO_MAX_SIDE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
    return ok(webp);
  } catch {
    return err(appError("validation", "photo_unreadable"));
  }
}

/** Det lille bildet på oppskriftskortene (Story 7.6): 4:3, omtrent dobbelt så stort som det vises. */
export const PHOTO_THUMBNAIL_WIDTH = 240;
export const PHOTO_THUMBNAIL_HEIGHT = 180;

/**
 * Et lite utsnitt (4:3) av et lagret bilde, til oppskriftskortene (Story 7.6). Lages når
 * det trengs (nettleseren holder på det), så bare ett bilde lagres per oppskrift.
 */
export async function makeThumbnail(webp: Uint8Array): Promise<Uint8Array> {
  return sharp(webp, { limitInputPixels: PHOTO_MAX_PIXELS })
    .resize({ width: PHOTO_THUMBNAIL_WIDTH, height: PHOTO_THUMBNAIL_HEIGHT, fit: "cover" })
    .webp({ quality: 75 })
    .toBuffer();
}
