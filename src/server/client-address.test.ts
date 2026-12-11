import { describe, expect, it } from "vitest";
import { clientAddress } from "./client-address";

describe("clientAddress", () => {
  it("bruker den bakerste adressen, som mellomtjeneren selv har lagt til", () => {
    expect(clientAddress("1.2.3.4, 203.0.113.9", null)).toBe("203.0.113.9");
    expect(clientAddress("203.0.113.9", null)).toBe("203.0.113.9");
  });

  it("en klient som skriver sin egen x-forwarded-for, kan ikke velge adressen bak en mellomtjener", () => {
    const sentByClient = "10.0.0.1";
    const afterProxy = `${sentByClient}, 198.51.100.7`;
    expect(clientAddress(afterProxy, null)).toBe("198.51.100.7");
  });

  it("faller tilbake til x-real-ip og så «ukjent», og kutter lange verdier", () => {
    expect(clientAddress(null, " 198.51.100.7 ")).toBe("198.51.100.7");
    expect(clientAddress(" , ", null)).toBe("ukjent");
    expect(clientAddress(null, null)).toBe("ukjent");
    expect(clientAddress("x".repeat(500), null)).toHaveLength(100);
  });
});
