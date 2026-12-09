import { describe, expect, it } from "vitest";
import { PHOTO_MAX_BYTES } from "@/server/adapters/photo-processing";
import { BACKUP_MAX_BYTES } from "@/server/services/backup-service";
import nextConfig from "../next.config";

describe("next.config (Story 7.1)", () => {
  it("sender sikkerhetshoder på alle sider", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe("/:path*");
    const headers = Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(headers["Content-Security-Policy"]).toContain("form-action 'self'");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  });

  it("skjuler X-Powered-By", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("tar imot sikkerhetskopier og bilder opp til grensene i appen", () => {
    const limit = nextConfig.experimental?.serverActions?.bodySizeLimit;
    expect(limit).toBe("11mb");
    expect(11 * 1024 * 1024).toBeGreaterThan(BACKUP_MAX_BYTES);
    expect(11 * 1024 * 1024).toBeGreaterThan(PHOTO_MAX_BYTES);
  });
});
