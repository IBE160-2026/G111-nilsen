import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  makeThumbnail,
  PHOTO_MAX_BYTES,
  PHOTO_MAX_SIDE,
  PHOTO_THUMBNAIL_HEIGHT,
  PHOTO_THUMBNAIL_WIDTH,
  processPhoto,
  sniffPhotoFormat,
} from "./photo-processing";

async function image(width: number, height: number, format: "png" | "jpeg" | "webp" = "png") {
  return new Uint8Array(
    await sharp({
      create: { width, height, channels: 3, background: { r: 200, g: 120, b: 60 } },
    })
      .toFormat(format)
      .toBuffer(),
  );
}

function detail(result: Awaited<ReturnType<typeof processPhoto>>) {
  return result.ok ? null : result.error.detail;
}

describe("sniffPhotoFormat (Story 7.5)", () => {
  it("kjenner igjen JPEG, PNG og WebP på innholdet", async () => {
    expect(sniffPhotoFormat(await image(4, 4, "jpeg"))).toBe("jpeg");
    expect(sniffPhotoFormat(await image(4, 4, "png"))).toBe("png");
    expect(sniffPhotoFormat(await image(4, 4, "webp"))).toBe("webp");
  });

  it("avviser SVG, GIF og annet, uansett hva fila heter", () => {
    const text = new TextEncoder();
    expect(sniffPhotoFormat(text.encode('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(sniffPhotoFormat(text.encode("GIF89a"))).toBeNull();
    expect(sniffPhotoFormat(new Uint8Array([0xff, 0xd8]))).toBeNull();
    expect(sniffPhotoFormat(new Uint8Array())).toBeNull();
  });
});

describe("processPhoto (Story 7.5)", () => {
  it("gjør store bilder mindre og lagrer som WebP", async () => {
    const result = await processPhoto(await image(3000, 1000, "jpeg"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const meta = await sharp(result.value).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBe(PHOTO_MAX_SIDE);
    expect(meta.height).toBe(533);
  });

  it("forstørrer ikke små bilder", async () => {
    const result = await processPhoto(await image(300, 200));
    if (!result.ok) throw new Error("feil");
    const meta = await sharp(result.value).metadata();
    expect([meta.width, meta.height]).toEqual([300, 200]);
  });

  it("fjerner EXIF (GPS-posisjon, kamera) og snur bildet etter orienteringen", async () => {
    const withExif = new Uint8Array(
      await sharp(await image(200, 100, "jpeg"))
        .withMetadata({ orientation: 6 })
        .withExifMerge({
          IFD0: { Make: "Kamera", Model: "Telefon" },
          IFD3: { GPSLatitudeRef: "N", GPSLatitude: "59/1 54/1 0/1" },
        })
        .jpeg()
        .toBuffer(),
    );
    const input = await sharp(withExif).metadata();
    expect(Buffer.from(input.exif ?? []).toString("latin1")).toContain("Telefon");
    expect(input.orientation).toBe(6);
    const result = await processPhoto(withExif);
    if (!result.ok) throw new Error("feil");
    const meta = await sharp(result.value).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
    expect([meta.width, meta.height]).toEqual([100, 200]);
  });

  it("avviser tom fil, for stor fil, feil type og ødelagt bilde", async () => {
    expect(detail(await processPhoto(new Uint8Array()))).toBe("photo_empty");
    const big = new Uint8Array(PHOTO_MAX_BYTES + 1);
    big.set([0xff, 0xd8, 0xff]);
    expect(detail(await processPhoto(big))).toBe("photo_too_large");
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    expect(detail(await processPhoto(svg))).toBe("photo_type");
    const broken = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(detail(await processPhoto(broken))).toBe("photo_unreadable");
  });

  it("avviser bilder med flere piksler enn grensen (dekompresjonsbombe)", async () => {
    const huge = await image(10_000, 6_000, "png");
    expect(detail(await processPhoto(huge))).toBe("photo_unreadable");
  });
});

describe("makeThumbnail (Story 7.6)", () => {
  it("gir et lite WebP-utsnitt i 4:3", async () => {
    const processed = await processPhoto(await image(1600, 900));
    if (!processed.ok) throw new Error("feil");
    const meta = await sharp(await makeThumbnail(processed.value)).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual([
      "webp",
      PHOTO_THUMBNAIL_WIDTH,
      PHOTO_THUMBNAIL_HEIGHT,
    ]);
  });
});
