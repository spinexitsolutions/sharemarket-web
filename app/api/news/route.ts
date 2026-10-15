import { json } from "@/lib/api";
import { getNews } from "@/lib/news";

export async function GET() {
  return json(await getNews());
}
