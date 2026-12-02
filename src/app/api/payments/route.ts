import { connection } from "next/server";
import { DEMO_USER, handle } from "@/lib/http";
import { store } from "@/lib/payments";
export const GET = () => handle(async () => {
  await connection();
  const payments = [...store.payments.values()].filter((p) => p.user === DEMO_USER);
  payments.forEach((p) => store.expire(p));
  return { recipients: [...store.recipients.values()].filter((r) => r.user === DEMO_USER), payments: payments.reverse() };
});
export const POST = (req: Request) => handle(async () => {
  const b = await req.json();
  return store.create(DEMO_USER, String(b.recipientId), b.kind === "NGN" ? "NGN" : "USDT", String(b.amount));
});
