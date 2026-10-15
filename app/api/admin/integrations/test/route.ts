import { body, fail, json } from "@/lib/api";
import { testAssistant } from "@/lib/ai";
import { isAdmin } from "@/lib/auth";
import { sendEmail, emailLayout } from "@/lib/email";
import { getIntegrations } from "@/lib/integrations";
import { testMarketProvider } from "@/lib/marketData";
import { testNews } from "@/lib/news";
import { testRazorpay } from "@/lib/payments";
import { getContent } from "@/lib/store";

export async function POST(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const { section } = await body<{ section?: string }>(req);
  try {
    let message: string;
    switch (section) {
      case "market":
        message = await testMarketProvider();
        break;
      case "razorpay":
        message = await testRazorpay();
        break;
      case "resend": {
        const { settings } = await getContent();
        const r = await sendEmail(settings.email, "Test email from your website", emailLayout("It works!", "Your Resend integration is configured correctly."));
        if (!r.sent) throw new Error(r.error ?? "No API key saved.");
        message = `Test email sent to ${settings.email}.`;
        break;
      }
      case "gnews":
        message = await testNews();
        break;
      case "anthropic":
        message = await testAssistant();
        break;
      case "analytics": {
        const { analytics } = await getIntegrations();
        if (!/^G-[A-Z0-9]+$/i.test(analytics.gaId)) throw new Error("Measurement ID should look like G-XXXXXXXXXX.");
        message = "Measurement ID looks valid — the tag is now on every public page.";
        break;
      }
      default:
        return fail("Unknown integration");
    }
    return json({ ok: true, message });
  } catch (e) {
    return json({ ok: false, message: (e as Error).message });
  }
}
