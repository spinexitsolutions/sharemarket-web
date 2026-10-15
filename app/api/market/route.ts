import { NextResponse } from "next/server";
import { getQuotes } from "@/lib/marketData";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ quotes: await getQuotes(), at: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
