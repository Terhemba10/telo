import { DEMO_USER, handle } from "@/lib/http";
import { store } from "@/lib/payments";
export const POST = (req: Request, ctx: { params: Promise<{ id: string }> }) => handle(async () => {
  const b = await req.json();
  if (typeof b.approve !== "boolean") throw new Error("Choose approve or decline.");
  return store.decide(DEMO_USER, (await ctx.params).id, b.approve);
});
