import "server-only";
import { getIntegrations } from "./integrations";
import { getContent } from "./store";

export interface NewsItem {
  title: string;
  description: string;
  url: string;
  image?: string;
  source: string;
  publishedAt: string;
}

let cache: { at: number; key: string; items: NewsItem[] } | null = null;

/** Live headlines from GNews when configured, otherwise the site's own published posts. */
export async function getNews(): Promise<{ items: NewsItem[]; source: "live" | "demo" }> {
  const { gnews } = await getIntegrations();
  if (gnews.apiKey) {
    const key = gnews.apiKey + gnews.query;
    if (cache && cache.key === key && Date.now() - cache.at < 15 * 60_000) return { items: cache.items, source: "live" };
    try {
      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(gnews.query)}&lang=en&country=in&max=12&apikey=${encodeURIComponent(gnews.apiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.errors?.[0] || `HTTP ${res.status}`);
      const items: NewsItem[] = (data.articles ?? []).map((a: Record<string, unknown>) => ({
        title: String(a.title),
        description: String(a.description ?? ""),
        url: String(a.url),
        image: a.image ? String(a.image) : undefined,
        source: String((a.source as { name?: string })?.name ?? "News"),
        publishedAt: String(a.publishedAt),
      }));
      cache = { at: Date.now(), key, items };
      return { items, source: "live" };
    } catch (e) {
      console.warn("[news] failed:", (e as Error).message);
    }
  }
  const { posts, settings } = await getContent();
  return {
    source: "demo",
    items: posts
      .filter((p) => p.published)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((p) => ({ title: p.title, description: p.excerpt, url: `/blog/${p.slug}`, source: settings.siteName, publishedAt: p.date })),
  };
}

export async function testNews() {
  cache = null;
  const r = await getNews();
  if (r.source !== "live") throw new Error("Could not fetch live headlines — check the key.");
  return `${r.items.length} headlines fetched. Latest: “${r.items[0]?.title ?? "—"}”`;
}
