"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { formatUnits } from "@/lib/money";
type R = { id: string; name: string; note: string; address: string };
type Q = { buy: string; fee: string; total: string; expiresAt: number };
type P = { id: string; recipientId: string; status: string; token: string; quote: Q; events: { text: string }[] };
async function api(path: string, body?: unknown) {
  const r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  return j;
}
const n = (v: string, d = 2) => formatUnits(BigInt(v), 6, d);
export default function Home() {
  const [data, setData] = useState<{ recipients: R[]; payments: P[] }>({ recipients: [], payments: [] });
  const [who, setWho] = useState(""), [kind, setKind] = useState("NGN"), [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<Q | null>(null), [left, setLeft] = useState(0), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const load = useCallback(() => api("/api/payments").then(setData, (e) => setErr(e.message)), []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!quote) return;
    const t = setInterval(() => setLeft(Math.max(0, Math.ceil((quote.expiresAt - Date.now()) / 1000))), 250);
    return () => clearInterval(t);
  }, [quote]);
  async function run(fn: () => Promise<unknown>) {
    setErr(""); setBusy(true);
    try { await fn(); await load(); } catch (e) { setErr(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  function addRecipient(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget, b = Object.fromEntries(new FormData(f));
    void run(async () => { const r = await api("/api/recipients", b); setWho(r.id); f.reset(); });
  }
  return (
    <main className="mx-auto w-full max-w-md p-4 pb-16">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <header className="flex items-center gap-3"><img src="/logo.svg" alt="" width={44} height={44} /><h1 className="text-2xl font-bold">Telo</h1></header>
      <p className="mt-2">Send money home in naira.</p>
      <p className="mt-3 rounded-lg bg-amber-100 p-3 text-amber-950">Practice mode. The rate is made up and no money moves.</p>
      {err && <p role="alert" className="mt-3 rounded-lg bg-red-100 p-3 text-red-900">{err}</p>}
      <form className="card" onSubmit={addRecipient}>
        <h2 className="font-bold">Add a recipient</h2>
        <label>Name<input className="field" name="name" required maxLength={60} /></label>
        <label>Celo wallet<input className="field" name="address" required placeholder="0x…" autoComplete="off" /></label>
        <label>Note<input className="field" name="note" maxLength={60} placeholder="Mum" /></label>
        <button className="btn alt" disabled={busy}>Save recipient</button>
      </form>
      <section className="card">
        <h2 className="font-bold">Send</h2>
        <label>To<select className="field" value={who} onChange={(e) => setWho(e.target.value)}><option value="">Choose</option>{data.recipients.map((r) => <option key={r.id} value={r.id}>{r.name}{r.note && ` (${r.note})`}</option>)}</select></label>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <label>Amount<input className="field" inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setQuote(null); }} /></label>
          <label>Currency<select className="field" value={kind} onChange={(e) => { setKind(e.target.value); setQuote(null); }}><option value="NGN">NGN</option><option value="USDT">USD₮</option></select></label>
        </div>
        <p className="text-sm opacity-70">Minimum 1 USD₮. Daily limit 10 USD₮.</p>
        <button className="btn alt" disabled={busy || !amount} onClick={() => run(async () => { const q = await api("/api/quote", { kind, amount }); setLeft(60); setQuote(q); })}>Get quote</button>
        {quote && <div>
          <p>They get <b>₦{n(quote.buy)}</b></p>
          <p>Fee {n(quote.fee, 6)} USD₮</p>
          <p>You pay <b>{n(quote.total, 6)} USD₮</b></p>
          <p className="text-sm opacity-70">{left ? `Quote ends in ${left}s` : "Quote expired. Get a new one."}</p>
          <button className="btn mt-3 w-full" disabled={busy || !left || !who} onClick={() => run(async () => { await api("/api/payments", { recipientId: who, kind, amount }); setQuote(null); setAmount(""); })}>Ask for approval</button>
        </div>}
      </section>
      <h2 className="mt-6 font-bold">Activity</h2>
      {data.payments.length === 0 && <p className="mt-2 opacity-70">No payments yet.</p>}
      {data.payments.map((p) => <article className="card" key={p.id}>
        <p><b>₦{n(p.quote.buy)}</b> to {data.recipients.find((r) => r.id === p.recipientId)?.name}</p>
        <p className="text-sm opacity-70">{p.events.map((e) => e.text).join(" → ")}</p>
        {p.status === "pending" && <div className="flex gap-3">
          <button className="btn" disabled={busy} onClick={() => run(() => api(`/api/payments/${p.id}`, { approve: true }))}>Approve</button>
          <button className="btn alt" disabled={busy} onClick={() => run(() => api(`/api/payments/${p.id}`, { approve: false }))}>Decline</button>
        </div>}
        {p.status === "done" && <a className="underline" href={`/r/${p.token}`}>Open receipt</a>}
      </article>)}
    </main>
  );
}
