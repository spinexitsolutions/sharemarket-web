import "server-only";
import { emailLayout, sendEmail } from "./email";
import { newOtp, type User } from "./users";

/** Issues an OTP on the user and emails it. In demo mode the code is returned so the UI can show it. */
export async function issueOtp(user: User, purpose: "verify" | "reset") {
  const { code, record } = newOtp(purpose);
  user.otp = record;
  const title = purpose === "verify" ? "Verify your email" : "Reset your password";
  const res = await sendEmail(
    user.email,
    `${code} is your Nivesh code`,
    emailLayout(title, `Your one-time code is <b style="font-size:24px;letter-spacing:4px;color:#3ee6a0">${code}</b><br/>It expires in 10 minutes.`),
  );
  return { emailed: res.sent, demoCode: res.sent ? undefined : code };
}
