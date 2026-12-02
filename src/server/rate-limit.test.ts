import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter (Story 7.1)", () => {
  it("teller per nøkkel og stopper ved grensen", () => {
    const limiter = createRateLimiter({ max: 3, windowMs: 1000 });
    for (let i = 0; i < 3; i += 1) {
      expect(limiter.limited("a", 0)).toBe(false);
      limiter.add("a", 0);
    }
    expect(limiter.limited("a", 0)).toBe(true);
    expect(limiter.limited("b", 0)).toBe(false);
  });

  it("glemmer hendelser som er eldre enn vinduet", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 1000 });
    limiter.add("a", 0);
    limiter.add("a", 500);
    expect(limiter.limited("a", 999)).toBe(true);
    expect(limiter.count("a", 1000)).toBe(1);
    expect(limiter.limited("a", 1500)).toBe(false);
  });

  it("clear nullstiller nøkkelen", () => {
    const limiter = createRateLimiter({ max: 1, windowMs: 1000 });
    limiter.add("a", 0);
    limiter.clear("a");
    expect(limiter.limited("a", 0)).toBe(false);
  });

  it("holder antall nøkler under grensen og glemmer den eldste", () => {
    const limiter = createRateLimiter({ max: 1, windowMs: 1000, maxKeys: 2 });
    limiter.add("a", 0);
    limiter.add("b", 1);
    limiter.add("c", 2);
    expect(limiter.limited("a", 3)).toBe(false);
    expect(limiter.limited("b", 3)).toBe(true);
    expect(limiter.limited("c", 3)).toBe(true);
  });

  it("lagrer aldri flere tidspunkter enn grensen per nøkkel", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 1000 });
    for (let i = 0; i < 100; i += 1) limiter.add("a", i);
    expect(limiter.count("a", 100)).toBe(2);
  });
});
