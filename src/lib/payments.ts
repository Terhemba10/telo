import { randomBytes, randomUUID } from "node:crypto";
import { getAddress, isAddress, zeroAddress } from "viem";
import { mockQuote, type Quote } from "./quote";
import { parseUnitsStrict } from "./money";

export const APPROVAL_MS = 30 * 60_000;
export const DAILY_LIMIT = 10_000_000n;
export type Recipient = { id: string; user: string; name: string; address: string; note: string };
export type Status = "pending" | "executing" | "done" | "declined" | "expired";
export type Payment = {
  id: string; user: string; recipientId: string; status: Status; quote: Quote; minBuy: bigint;
  createdAt: number; approvedAt?: number; token: string; events: { at: number; text: string }[];
};

/** In-memory mock store. Replaced by a database with atomic updates before real money. */
export class Store {
  recipients = new Map<string, Recipient>();
  payments = new Map<string, Payment>();

  addRecipient(user: string, name: string, address: string, note: string): Recipient {
    name = name.trim(); note = note.trim();
    if (!name || name.length > 60 || note.length > 60) throw new Error("Enter a name and a note of up to 60 letters.");
    if (!isAddress(address) || getAddress(address) === zeroAddress) throw new Error("Enter a valid Celo wallet address.");
    const r = { id: randomUUID(), user, name, address: getAddress(address), note };
    this.recipients.set(r.id, r);
    return r;
  }
  create(user: string, recipientId: string, kind: "USDT" | "NGN", text: string, now = Date.now()): Payment {
    if (this.recipients.get(recipientId)?.user !== user) throw new Error("Recipient not found.");
    const quote = mockQuote(kind, parseUnitsStrict(text, 6), now);
    this.checkLimit(user, quote.total, now);
    const p: Payment = {
      id: randomUUID(), user, recipientId, status: "pending", quote, minBuy: quote.buy, createdAt: now,
      token: randomBytes(24).toString("base64url"), events: [{ at: now, text: "Approval requested" }],
    };
    this.payments.set(p.id, p);
    return p;
  }
  /** Synchronous check-and-set, so an approval can win only once in this process. */
  decide(user: string, id: string, yes: boolean, now = Date.now()): Payment {
    const p = this.payments.get(id);
    if (!p || p.user !== user) throw new Error("Payment not found.");
    this.expire(p, now);
    if (p.status !== "pending") throw new Error(`This payment is already ${p.status}.`);
    if (!yes) { p.status = "declined"; p.events.push({ at: now, text: "Declined" }); return p; }
    this.checkLimit(user, p.quote.total, now);
    const fresh = mockQuote("USDT", p.quote.sell, now);
    if (fresh.buy < p.minBuy || fresh.total > p.quote.total) throw new Error("The rate got worse. Please approve again.");
    p.status = "executing"; p.approvedAt = now; p.quote = fresh;
    p.events.push({ at: now, text: "Approved" }, { at: now, text: "Mock swap finished" }, { at: now, text: "Mock transfer finished" });
    p.status = "done";
    return p;
  }
  expire(p: Payment, now = Date.now()) {
    if (p.status === "pending" && now >= p.createdAt + APPROVAL_MS) {
      p.status = "expired"; p.events.push({ at: now, text: "Approval expired" });
    }
  }
  private checkLimit(user: string, extra: bigint, now: number) {
    const day = new Date(now).toISOString().slice(0, 10);
    const used = [...this.payments.values()]
      .filter((p) => p.user === user && p.approvedAt !== undefined && new Date(p.approvedAt).toISOString().slice(0, 10) === day)
      .reduce((s, p) => s + p.quote.total, 0n);
    if (used + extra > DAILY_LIMIT) throw new Error("This is over your daily limit of 10 USD₮.");
  }
}
const g = globalThis as unknown as { teloStore?: Store };
export const store = (g.teloStore ??= new Store());
