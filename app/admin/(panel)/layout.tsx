import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import { Sidebar } from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { settings } = await getContent();
  return (
    <div className="min-h-[100dvh] md:flex">
      <Sidebar siteName={settings.siteName} />
      <main className="min-w-0 flex-1 px-4 pb-24 pt-6 md:px-10 md:pt-10">{children}</main>
    </div>
  );
}
