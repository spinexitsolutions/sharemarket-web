import { fail, json, body } from "@/lib/api";
import { isAdmin } from "@/lib/auth";
import { getMaskedIntegrations, integrationStatus, saveIntegrationSection, type Integrations } from "@/lib/integrations";

const SECTIONS = ["market", "razorpay", "resend", "gnews", "anthropic", "analytics"];

export async function GET() {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  return json({ values: await getMaskedIntegrations(), status: await integrationStatus() });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const b = await body<{ section?: string; values?: Record<string, unknown> }>(req);
  if (!b.section || !SECTIONS.includes(b.section) || typeof b.values !== "object") return fail("Bad request");
  await saveIntegrationSection(b.section as keyof Integrations, b.values!);
  return json({ ok: true, values: await getMaskedIntegrations(), status: await integrationStatus() });
}
