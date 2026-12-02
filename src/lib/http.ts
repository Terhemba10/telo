import { NextResponse } from "next/server";
export const DEMO_USER = "demo"; // replaced by Google sign-in
export const mockOnly = () => {
  if ((process.env.TELO_MODE ?? "mock") !== "mock") throw new Error("Only mock mode is built.");
};
export const json = (v: unknown, status = 200) =>
  new NextResponse(JSON.stringify(v, (_, x) => (typeof x === "bigint" ? x.toString() : x)), {
    status, headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
export async function handle(fn: () => unknown) {
  try { mockOnly(); return json(await fn()); }
  catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 400); }
}
