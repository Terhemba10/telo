import { DEMO_USER, handle } from "@/lib/http";
import { store } from "@/lib/payments";
export const POST = (req: Request) => handle(async () => {
  const b = await req.json();
  return store.addRecipient(DEMO_USER, String(b.name ?? ""), String(b.address ?? ""), String(b.note ?? ""));
});
