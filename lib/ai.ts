import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { formatPct, formatPrice } from "./format";
import { getIntegrations } from "./integrations";
import { getQuotes } from "./marketData";
import { getContent } from "./store";
import type { Quote } from "./types";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

// Models that accept the server-side refusal fallback in its "default" form.
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-opus-5", "claude-fable-5-1", "claude-sonnet-5-5"]);

function snapshot(quotes: Quote[]) {
  return quotes
    .map((q) => `${q.symbol} (${q.name}, ${q.sector}): ₹${formatPrice(q.price)} ${formatPct(q.changePct)} today, day range ${formatPrice(q.low)}-${formatPrice(q.high)}`)
    .join("\n");
}

export async function askAssistant(history: ChatTurn[]): Promise<{ answer: string; mode: "live" | "demo" }> {
  const [{ anthropic }, quotes, { settings, stocks }] = await Promise.all([getIntegrations(), getQuotes(), getContent()]);
  if (!anthropic.apiKey) return { answer: demoAnswer(history[history.length - 1]?.content ?? "", quotes), mode: "demo" };

  const about = stocks.filter((s) => s.about).map((s) => `${s.symbol}: ${s.about}`).join("\n");
  const system = `You are the research assistant on ${settings.siteName}, an Indian stock-market website. Answer questions about Indian markets, the listed companies, investing concepts and personal-finance basics in clear, friendly language. Reply in the same language the user writes in (English, Hindi or Hinglish). Keep answers concise and well structured with short paragraphs or bullets.

Never give personalised buy/sell recommendations or price targets; explain the factors instead and remind users to consult a SEBI-registered adviser for personal advice. If you are unsure or the data below doesn't cover something, say so rather than guessing.

Current prices on the site (${quotes[0]?.source === "live" ? "live" : "simulated demo data"}):
${snapshot(quotes)}

Company notes:
${about}`;

  const client = new Anthropic({ apiKey: anthropic.apiKey });
  const model = anthropic.model || "claude-opus-5-5";
  try {
    const response = await client.beta.messages.create({
      model,
      max_tokens: 4000,
      system,
      messages: history.slice(-12).map((t) => ({ role: t.role, content: t.content })),
      output_config: { effort: "low" },
      ...(FALLBACK_MODELS.has(model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    });
    if (response.stop_reason === "refusal") {
      return { answer: "I can't help with that one. Try asking about a company, a market concept or how something works.", mode: "live" };
    }
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return { answer: text || "I couldn't come up with an answer — please rephrase.", mode: "live" };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) throw new Error("The AI API key is invalid. Update it in Admin → Integrations.");
    if (error instanceof Anthropic.RateLimitError) throw new Error("The AI assistant is busy right now. Please try again in a minute.");
    if (error instanceof Anthropic.APIError) throw new Error(`AI service error (${error.status}). Please try again.`);
    throw error;
  }
}

/** Rule-based answer used when no API key is configured. */
function demoAnswer(question: string, quotes: Quote[]) {
  const q = question.toLowerCase();
  const hit = quotes.find((x) => q.includes(x.symbol.toLowerCase()) || q.includes(x.name.toLowerCase().split(" ")[0]));
  const note = "\n\n_Demo mode: connect a Claude API key in Admin → Integrations for full AI answers._";
  if (hit) {
    const dir = hit.changePct >= 0 ? "up" : "down";
    return `**${hit.symbol}** (${hit.name}) is trading at **₹${formatPrice(hit.price)}**, ${dir} ${Math.abs(hit.changePct).toFixed(2)}% today. The day's range is ₹${formatPrice(hit.low)} – ₹${formatPrice(hit.high)}.\n\nThings worth checking before investing: revenue and profit growth over 3–5 years, debt levels, return on equity, and how the valuation compares with sector peers. This is not investment advice.${note}`;
  }
  if (q.includes("sip")) return `A **SIP** (Systematic Investment Plan) invests a fixed amount every month. It averages your purchase cost across market ups and downs and builds discipline. Try the SIP calculator on the Tools page to see how ₹5,000/month could grow.${note}`;
  if (q.includes("ipo")) return `An **IPO** is when a company first sells shares to the public. Check the price band, lot size, what the money will be used for, and the company's financials in the red herring prospectus. See the IPO page for current issues.${note}`;
  const gainers = [...quotes].filter((x) => x.kind === "stock").sort((a, b) => b.changePct - a.changePct).slice(0, 3);
  return `Here's today's snapshot — top movers: ${gainers.map((g) => `${g.symbol} (${formatPct(g.changePct)})`).join(", ")}.\n\nAsk me about a specific company (e.g. "Tell me about TCS"), SIPs, IPOs, or concepts like P/E ratio.${note}`;
}

export async function testAssistant() {
  const r = await askAssistant([{ role: "user", content: "Reply with just: OK" }]);
  if (r.mode !== "live") throw new Error("No API key saved.");
  return `Connected — model replied: “${r.answer.slice(0, 60)}”`;
}
