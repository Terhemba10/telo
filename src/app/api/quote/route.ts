import { handle } from "@/lib/http";
import { parseUnitsStrict } from "@/lib/money";
import { mockQuote } from "@/lib/quote";
export const POST = (req: Request) => handle(async () => {
  const b = await req.json();
  return mockQuote(b.kind === "NGN" ? "NGN" : "USDT", parseUnitsStrict(String(b.amount), 6));
});
