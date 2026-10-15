import type { CollectionKey, SingletonKey } from "./types";

export type FieldType = "text" | "textarea" | "number" | "boolean" | "select" | "date" | "url" | "image";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  rows?: number;
  help?: string;
  full?: boolean;
}

export const ICONS = ["spark", "layers", "shield", "target", "brain", "bell", "chart", "bolt", "globe", "wallet"];

interface Base {
  label: string;
  description: string;
  fields: Field[];
}

export interface SingletonSchema extends Base {
  kind: "singleton";
}

export interface CollectionSchema extends Base {
  kind: "collection";
  titleField: string;
  subtitleField?: string;
  newItem: Record<string, unknown>;
}

export const singletons: Record<SingletonKey, SingletonSchema> = {
  hero: {
    kind: "singleton",
    label: "Hero",
    description: "The first thing every visitor sees.",
    fields: [
      { name: "eyebrow", label: "Eyebrow tag", type: "text" },
      { name: "titleLine1", label: "Title line 1", type: "text" },
      { name: "titleAccent", label: "Title accent (serif italic)", type: "text" },
      { name: "titleLine3", label: "Title line 3", type: "text" },
      { name: "subtitle", label: "Subtitle", type: "textarea", rows: 3, full: true },
      { name: "primaryLabel", label: "Primary button label", type: "text" },
      { name: "primaryHref", label: "Primary button link", type: "text" },
      { name: "secondaryLabel", label: "Secondary button label", type: "text" },
      { name: "secondaryHref", label: "Secondary button link", type: "text" },
      { name: "trustText", label: "Trust line", type: "text", full: true },
      { name: "portfolioLabel", label: "Portfolio card label", type: "text" },
      { name: "portfolioValue", label: "Portfolio card value (₹)", type: "number" },
    ],
  },
  manifesto: {
    kind: "singleton",
    label: "Manifesto",
    description: "Big scroll-revealed statement. Words light up as visitors scroll.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "text", label: "Statement", type: "textarea", rows: 6, full: true, help: "Wrap a word in *asterisks* to highlight it in serif italic." },
    ],
  },
  cta: {
    kind: "singleton",
    label: "Call to action",
    description: "Closing newsletter block above the footer.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "buttonLabel", label: "Button label", type: "text" },
      { name: "title", label: "Title", type: "textarea", rows: 2, full: true },
      { name: "subtitle", label: "Subtitle", type: "textarea", rows: 3, full: true },
    ],
  },
  settings: {
    kind: "singleton",
    label: "Site settings",
    description: "Brand name, contact details and social links.",
    fields: [
      { name: "siteName", label: "Site name", type: "text" },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "email", label: "Email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "address", label: "Address", type: "text", full: true },
      { name: "twitter", label: "X / Twitter URL", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "youtube", label: "YouTube URL", type: "url" },
      { name: "disclaimer", label: "Footer disclaimer", type: "textarea", rows: 4, full: true },
      { name: "demoBanner", label: "Top banner text (leave empty to hide)", type: "text", full: true },
    ],
  },
};

export const collections: Record<CollectionKey, CollectionSchema> = {
  stocks: {
    kind: "collection",
    label: "Stocks & indices",
    description: "Symbols shown in the live ticker, markets table and hero cards. Price is the base price for the live simulation.",
    titleField: "symbol",
    subtitleField: "name",
    newItem: { symbol: "NEWSYM", name: "New company", exchange: "NSE", sector: "Other", kind: "stock", price: 100 },
    fields: [
      { name: "symbol", label: "Symbol", type: "text" },
      { name: "name", label: "Company / index name", type: "text" },
      { name: "exchange", label: "Exchange", type: "select", options: ["NSE", "BSE"] },
      { name: "kind", label: "Type", type: "select", options: ["stock", "index"] },
      { name: "sector", label: "Sector", type: "text" },
      { name: "price", label: "Base price (₹)", type: "number", help: "Used by the simulator when no live data provider is connected" },
      { name: "providerSymbol", label: "Provider symbol (optional)", type: "text", help: "Override for the live API, e.g. NSE:NIFTY BANK for Kite or RELIANCE for Twelve Data" },
      { name: "marketCap", label: "Market cap (₹ Cr, optional)", type: "number" },
      { name: "pe", label: "P/E ratio (optional)", type: "number" },
      { name: "about", label: "About the company", type: "textarea", rows: 4, full: true },
    ],
  },
  posts: {
    kind: "collection",
    label: "Blog posts",
    description: "Insights and articles. Published posts appear on the home page and /blog.",
    titleField: "title",
    subtitleField: "category",
    newItem: { slug: "new-post", title: "Untitled post", excerpt: "", content: "", category: "Markets", cover: "", author: "Research Desk", date: new Date().toISOString().slice(0, 10), readTime: 4, published: false },
    fields: [
      { name: "title", label: "Title", type: "text", full: true },
      { name: "slug", label: "URL slug", type: "text", help: "Lowercase, words-separated-by-dashes" },
      { name: "category", label: "Category", type: "text" },
      { name: "author", label: "Author", type: "text" },
      { name: "date", label: "Publish date", type: "date" },
      { name: "readTime", label: "Read time (min)", type: "number" },
      { name: "published", label: "Published", type: "boolean" },
      { name: "cover", label: "Cover image (optional)", type: "image", full: true, help: "Upload or paste a URL. Leave empty for an auto-generated gradient cover." },
      { name: "excerpt", label: "Excerpt", type: "textarea", rows: 2, full: true },
      { name: "content", label: "Content", type: "textarea", rows: 14, full: true, help: "Separate paragraphs with a blank line. Lines starting with ## become headings." },
    ],
  },
  features: {
    kind: "collection",
    label: "Features",
    description: "Bento grid cards. Size controls the card footprint.",
    titleField: "title",
    subtitleField: "size",
    newItem: { title: "New feature", description: "", icon: "spark", size: "sm" },
    fields: [
      { name: "title", label: "Title", type: "text", full: true },
      { name: "icon", label: "Icon", type: "select", options: ICONS },
      { name: "size", label: "Card size", type: "select", options: ["lg", "md", "sm"] },
      { name: "description", label: "Description", type: "textarea", rows: 3, full: true },
    ],
  },
  stats: {
    kind: "collection",
    label: "Stats",
    description: "Animated counters below the hero.",
    titleField: "label",
    newItem: { value: 100, prefix: "", suffix: "+", decimals: 0, label: "New stat" },
    fields: [
      { name: "label", label: "Label", type: "text" },
      { name: "value", label: "Value", type: "number" },
      { name: "prefix", label: "Prefix", type: "text" },
      { name: "suffix", label: "Suffix", type: "text" },
      { name: "decimals", label: "Decimals", type: "number" },
    ],
  },
  steps: {
    kind: "collection",
    label: "How it works",
    description: "Steps in the horizontal scroll section.",
    titleField: "title",
    newItem: { title: "New step", description: "" },
    fields: [
      { name: "title", label: "Title", type: "text", full: true },
      { name: "description", label: "Description", type: "textarea", rows: 3, full: true },
    ],
  },
  testimonials: {
    kind: "collection",
    label: "Testimonials",
    description: "Infinite marquee of investor stories.",
    titleField: "name",
    subtitleField: "role",
    newItem: { name: "New investor", role: "", quote: "", rating: 5 },
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "role", label: "Role / city", type: "text" },
      { name: "rating", label: "Rating (1-5)", type: "number" },
      { name: "quote", label: "Quote", type: "textarea", rows: 4, full: true },
    ],
  },
  plans: {
    kind: "collection",
    label: "Pricing plans",
    description: "Subscription plans. One feature per line.",
    titleField: "name",
    subtitleField: "period",
    newItem: { name: "New plan", price: 0, period: "month", description: "", features: "", highlighted: false, ctaLabel: "Get started" },
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "price", label: "Price (₹)", type: "number" },
      { name: "period", label: "Period", type: "text" },
      { name: "ctaLabel", label: "Button label", type: "text" },
      { name: "highlighted", label: "Highlight this plan", type: "boolean" },
      { name: "description", label: "Short description", type: "text", full: true },
      { name: "features", label: "Features (one per line)", type: "textarea", rows: 6, full: true },
    ],
  },
  ipos: {
    kind: "collection",
    label: "IPOs",
    description: "Upcoming, open and recently listed IPOs shown on /ipo.",
    titleField: "name",
    subtitleField: "status",
    newItem: { name: "New IPO", symbol: "", status: "upcoming", openDate: "", closeDate: "", listingDate: "", priceBand: "₹100 – ₹110", lotSize: 100, issueSize: "₹500 Cr", gmp: 0, subscription: "", about: "" },
    fields: [
      { name: "name", label: "Company name", type: "text" },
      { name: "symbol", label: "Symbol", type: "text" },
      { name: "status", label: "Status", type: "select", options: ["upcoming", "open", "closed", "listed"] },
      { name: "priceBand", label: "Price band", type: "text" },
      { name: "openDate", label: "Open date", type: "date" },
      { name: "closeDate", label: "Close date", type: "date" },
      { name: "listingDate", label: "Listing date", type: "date" },
      { name: "lotSize", label: "Lot size (shares)", type: "number" },
      { name: "issueSize", label: "Issue size", type: "text" },
      { name: "gmp", label: "Grey market premium (₹)", type: "number" },
      { name: "subscription", label: "Subscription (e.g. 45.2x)", type: "text" },
      { name: "about", label: "About", type: "textarea", rows: 4, full: true },
    ],
  },
  pages: {
    kind: "collection",
    label: "Pages",
    description: "Standalone pages such as Privacy Policy, Terms and Disclaimer. Served at /p/your-slug.",
    titleField: "title",
    subtitleField: "slug",
    newItem: { slug: "new-page", title: "New page", content: "", showInFooter: true },
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "slug", label: "URL slug", type: "text" },
      { name: "showInFooter", label: "Show link in footer", type: "boolean" },
      { name: "content", label: "Content", type: "textarea", rows: 18, full: true, help: "Blank line = new paragraph. Lines starting with ## become headings." },
    ],
  },
  faqs: {
    kind: "collection",
    label: "FAQs",
    description: "Accordion questions.",
    titleField: "question",
    newItem: { question: "New question?", answer: "" },
    fields: [
      { name: "question", label: "Question", type: "text", full: true },
      { name: "answer", label: "Answer", type: "textarea", rows: 4, full: true },
    ],
  },
};

export const SECTION_LABELS: Record<string, string> = {
  ticker: "Live ticker tape",
  stats: "Animated stats",
  manifesto: "Scroll-reveal manifesto",
  features: "Features bento",
  markets: "Live markets board",
  steps: "How it works (horizontal scroll)",
  testimonials: "Testimonials marquee",
  plans: "Pricing plans",
  insights: "Latest insights (blog)",
  faq: "FAQ",
  cta: "Newsletter CTA",
  ipo: "IPO spotlight",
  tools: "Calculators teaser",
};
