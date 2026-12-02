import { ceilDiv } from "./money";
export const MIN_USDT = 1_000_000n; // documented Textile default (~$1), confirm with a live quote
export const FEE_BPS = 2n; // documented Celo fee
export const QUOTE_MS = 60_000;
const MOCK_NGN_PER_USDT = 1_500n; // made-up rate, never shown as live
export type Quote = { sell: bigint; buy: bigint; fee: bigint; total: bigint; expiresAt: number };
export function mockQuote(kind: "USDT" | "NGN", amount: bigint, now = Date.now()): Quote {
  const sell = kind === "USDT" ? amount : ceilDiv(amount, MOCK_NGN_PER_USDT);
  if (sell < MIN_USDT) throw new Error("The minimum is 1 USD₮.");
  const fee = ceilDiv(sell * FEE_BPS, 10_000n);
  const buy = kind === "NGN" ? amount : sell * MOCK_NGN_PER_USDT;
  return { sell, buy, fee, total: sell + fee, expiresAt: now + QUOTE_MS };
}
