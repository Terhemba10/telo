/** Exact decimal <-> atomic units. No floating point is used for money. */
export function parseUnitsStrict(text: string, decimals: number): bigint {
  if (!/^\d{1,12}(\.\d+)?$/.test(text)) throw new Error("Enter a valid amount.");
  const [whole, frac = ""] = text.split(".");
  if (frac.length > decimals) throw new Error("Too many decimal places.");
  return BigInt(whole + frac.padEnd(decimals, "0"));
}
export function formatUnits(v: bigint, decimals: number, show = 2): string {
  const s = v.toString().padStart(decimals + 1, "0");
  const whole = s.slice(0, -decimals).replace(/\B(?=(\d{3})+$)/g, ",");
  return show ? `${whole}.${s.slice(-decimals).slice(0, show)}` : whole;
}
export const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
