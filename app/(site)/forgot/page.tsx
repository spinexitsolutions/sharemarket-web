import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm, AuthShell } from "@/components/site/AuthForm";
import { currentUser } from "@/lib/userAuth";

export const metadata = { title: "Reset password" };

export default async function Page() {
  if (await currentUser()) redirect("/account");
  return (
    <AuthShell>
      <Suspense>
        <AuthForm mode="forgot" />
      </Suspense>
    </AuthShell>
  );
}
