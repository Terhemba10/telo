import { connection } from "next/server";
import { notFound } from "next/navigation";
import { formatUnits } from "@/lib/money";
import { store } from "@/lib/payments";
export const metadata = { title: "Telo receipt", robots: { index: false } };
export default async function Receipt({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const p = [...store.payments.values()].find((x) => x.token === token && x.status === "done");
  if (!p) notFound();
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="text-2xl font-bold">Payment receipt</h1>
      <p className="mt-3 rounded-lg bg-amber-100 p-3 text-amber-950">Practice only. No money moved.</p>
      <p className="mt-4 text-4xl font-bold">₦{formatUnits(p.quote.buy, 6)}</p>
      <p className="mt-2 opacity-70">{new Date(p.approvedAt!).toUTCString()}</p>
    </main>
  );
}
