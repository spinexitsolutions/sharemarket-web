import { NextResponse } from "next/server";
import { getContent } from "@/lib/store";
import { buildQuotes } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET() {
  const { stocks } = await getContent();
  return NextResponse.json(
    { quotes: buildQuotes(stocks), at: Date.now() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
