import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/userAuth";
import { AccountView } from "@/components/account/AccountView";

export const metadata = { title: "My account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!(await currentUser())) redirect("/login?next=/account");
  return (
    <Suspense>
      <AccountView />
    </Suspense>
  );
}
