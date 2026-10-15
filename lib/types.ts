export type SectionId =
  | "ticker"
  | "stats"
  | "manifesto"
  | "features"
  | "steps"
  | "markets"
  | "testimonials"
  | "plans"
  | "insights"
  | "faq"
  | "cta";

export interface SectionToggle {
  id: SectionId;
  enabled: boolean;
}

export interface Settings {
  siteName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  disclaimer: string;
  sections: SectionToggle[];
}

export interface Hero {
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  titleLine3: string;
  subtitle: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  trustText: string;
  portfolioLabel: string;
  portfolioValue: number;
}

export interface Manifesto {
  eyebrow: string;
  text: string;
}

export interface Cta {
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
}

export interface Stat {
  id: string;
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  label: string;
}

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
  size: "lg" | "md" | "sm";
}

export interface Step {
  id: string;
  title: string;
  description: string;
}

export interface Stock {
  id: string;
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  kind: "index" | "stock";
  price: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: string;
  highlighted: boolean;
  ctaLabel: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover: string;
  author: string;
  date: string;
  readTime: number;
  published: boolean;
}

export interface Content {
  settings: Settings;
  hero: Hero;
  manifesto: Manifesto;
  cta: Cta;
  stats: Stat[];
  features: Feature[];
  steps: Step[];
  stocks: Stock[];
  testimonials: Testimonial[];
  plans: Plan[];
  faqs: Faq[];
  posts: Post[];
}

export type SingletonKey = "settings" | "hero" | "manifesto" | "cta";
export type CollectionKey = "stats" | "features" | "steps" | "stocks" | "testimonials" | "plans" | "faqs" | "posts";
export type ContentKey = SingletonKey | CollectionKey;

export interface Lead {
  id: string;
  type: "newsletter" | "contact";
  email: string;
  name?: string;
  message?: string;
  createdAt: string;
}

export interface Quote {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  kind: "index" | "stock";
  price: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  spark: number[];
}
