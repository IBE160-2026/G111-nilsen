import { readPhotoFor } from "@/server/services/photo-service";
import { currentUserId } from "@/server/session";

/**
 * Viser et eget bilde (Story 7.5). Bare for den som kan se en oppskrift med bildet (eieren, eller
 * noen eieren deler samlingen med); alle andre får 404, også når bildet finnes. Id-en byttes når
 * bildet byttes, så nettleseren kan holde på det lenge, men bare privat (ikke i delte mellomlagre).
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const bytes = await readPhotoFor(await currentUserId(), id);
  if (bytes === null) {
    return new Response("Fant ikke bildet.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, max-age=31536000, immutable",
      // Om noen åpner bildet direkte, kan det aldri kjøre noe.
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
