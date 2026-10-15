import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const c = await getContent();
  const fixed = ["", "/markets", "/screener", "/ipo", "/news", "/tools", "/assistant", "/blog", "/contact"].map((p) => ({ url: `${base}${p}`, changeFrequency: "daily" as const }));
  return [
    ...fixed,
    ...c.stocks.map((s) => ({ url: `${base}/stocks/${encodeURIComponent(s.symbol)}`, changeFrequency: "hourly" as const })),
    ...c.posts.filter((p) => p.published).map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date })),
    ...c.pages.map((p) => ({ url: `${base}/p/${p.slug}` })),
  ];
}
