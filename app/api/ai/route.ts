import { body, fail, json } from "@/lib/api";
import { askAssistant, type ChatTurn } from "@/lib/ai";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!rateLimit(`ai:${clientIp(req)}`, 30, 60 * 60_000)) return fail("You've reached the hourly limit for the assistant. Try again later.", 429);
  const b = await body<{ messages?: ChatTurn[] }>(req);
  const messages = (Array.isArray(b.messages) ? b.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!messages.length || messages[messages.length - 1].role !== "user") return fail("Ask a question first.");
  try {
    return json(await askAssistant(messages));
  } catch (e) {
    return fail((e as Error).message, 502);
  }
}
