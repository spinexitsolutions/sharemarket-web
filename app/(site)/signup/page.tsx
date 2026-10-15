import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm, AuthShell } from "@/components/site/AuthForm";
import { currentUser } from "@/lib/userAuth";

export const metadata = { title: "Sign up" };

export default async function Page() {
  if (await currentUser()) redirect("/account");
  return (
    <AuthShell>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthShell>
  );
}
