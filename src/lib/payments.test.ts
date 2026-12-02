import { describe, expect, it } from "vitest";
import { APPROVAL_MS, Store } from "./payments";
import { formatUnits, parseUnitsStrict } from "./money";
import { mockQuote } from "./quote";
const A = "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e", T = Date.UTC(2026, 11, 3, 12);
const make = () => { const s = new Store(); return { s, r: s.addRecipient("u", "Ada", A, "Mum") }; };
describe("money", () => {
  it("handles 6 and 18 decimals exactly", () => {
    expect(parseUnitsStrict("1.5", 6)).toBe(1_500_000n);
    expect(parseUnitsStrict("1.5", 18)).toBe(1_500_000_000_000_000_000n);
    expect(formatUnits(1_234_567_890n, 6)).toBe("1,234.56");
  });
  it.each(["", "-1", "1e3", "0x1", "1.1234567", "1,000"])("rejects %s", (x) => expect(() => parseUnitsStrict(x, 6)).toThrow());
  it("rejects amounts below the minimum", () => expect(() => mockQuote("USDT", 999_999n)).toThrow(/minimum/));
});
describe("payments", () => {
  it("rejects bad and zero addresses", () => {
    const { s } = make();
    expect(() => s.addRecipient("u", "X", "0x123", "")).toThrow();
    expect(() => s.addRecipient("u", "X", "0x" + "0".repeat(40), "")).toThrow();
  });
  it("allows one approval only", () => {
    const { s, r } = make(), p = s.create("u", r.id, "USDT", "2", T);
    expect(s.decide("u", p.id, true, T).status).toBe("done");
    expect(() => s.decide("u", p.id, true, T)).toThrow(/already/);
  });
  it("cannot approve after declining", () => {
    const { s, r } = make(), p = s.create("u", r.id, "USDT", "2", T);
    s.decide("u", p.id, false, T);
    expect(() => s.decide("u", p.id, true, T)).toThrow(/declined/);
  });
  it("expires at 30 minutes", () => {
    const { s, r } = make(), p = s.create("u", r.id, "USDT", "2", T);
    expect(() => s.decide("u", p.id, true, T + APPROVAL_MS)).toThrow(/expired/);
  });
  it("rechecks the daily limit at approval and resets the next day", () => {
    const { s, r } = make(), a = s.create("u", r.id, "USDT", "6", T), b = s.create("u", r.id, "USDT", "6", T);
    s.decide("u", a.id, true, T);
    expect(() => s.decide("u", b.id, true, T)).toThrow(/limit/);
    expect(s.create("u", r.id, "USDT", "6", T + 86_400_000).status).toBe("pending");
  });
  it("blocks other users", () => {
    const { s, r } = make(), p = s.create("u", r.id, "USDT", "2", T);
    expect(() => s.create("v", r.id, "USDT", "2", T)).toThrow();
    expect(() => s.decide("v", p.id, true, T)).toThrow();
  });
});
