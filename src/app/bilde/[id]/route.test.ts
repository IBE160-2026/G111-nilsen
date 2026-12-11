import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ userId: 1 as number | null }));
vi.mock("@/server/session", () => ({ currentUserId: async () => session.userId }));

const readPhotoFor = vi.hoisted(() => vi.fn());
vi.mock("@/server/services/photo-service", () => ({ readPhotoFor }));

const { GET } = await import("./route");

const ID = "a".repeat(32);
const call = (id: string, query = "") =>
  GET(new Request(`http://localhost/bilde/${id}${query}`), { params: Promise.resolve({ id }) });

describe("GET /bilde/[id] (Story 7.5)", () => {
  beforeEach(() => {
    readPhotoFor.mockReset();
    session.userId = 1;
  });

  it("gir bildet som WebP, privat i nettleseren og uten mulighet til å kjøre noe", async () => {
    readPhotoFor.mockResolvedValue(new Uint8Array([1, 2, 3]));
    const response = await call(ID);
    expect(readPhotoFor).toHaveBeenCalledWith(1, ID, undefined, undefined, "full");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toBe("private, max-age=31536000, immutable");
    expect(response.headers.get("content-security-policy")).toContain("sandbox");
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual([1, 2, 3]);
  });

  it("gir 404 når brukeren ikke kan se bildet, uten å skille fra et bilde som ikke finnes", async () => {
    session.userId = null;
    readPhotoFor.mockResolvedValue(null);
    const response = await call(ID);
    expect(readPhotoFor).toHaveBeenCalledWith(null, ID, undefined, undefined, "full");
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("en skadet fil eller lesefeil gir 500 som ikke mellomlagres (Story 7.13)", async () => {
    readPhotoFor.mockRejectedValue(new Error("Input buffer has corrupt header"));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await call(ID, "?storrelse=liten");
    expect(response.status).toBe(500);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it("?storrelse=liten ber om det lille bildet til kortene (Story 7.6)", async () => {
    readPhotoFor.mockResolvedValue(new Uint8Array([9]));
    const response = await call(ID, "?storrelse=liten");
    expect(readPhotoFor).toHaveBeenCalledWith(1, ID, undefined, undefined, "small");
    expect(response.status).toBe(200);
  });
});
