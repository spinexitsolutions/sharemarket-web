import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import { Sidebar } from "@/components/admin/Sidebar";
import { storageMode } from "@/lib/json-file";
import { blobEnabled } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { settings } = await getContent();
  return (
    <div className="min-h-[100dvh] md:flex">
      <Sidebar siteName={settings.siteName} />
      <main className="min-w-0 flex-1 px-4 pb-24 pt-6 md:px-10 md:pt-10">
        {storageMode === "ephemeral" && (
          <div className="mb-6 rounded-2xl bg-[#ffd27a]/10 p-4 text-sm text-[#ffd27a] hairline">
            <b>Storage is temporary.</b> This deployment has no database connected, so admin edits, users and payments reset whenever the server restarts. In
            Vercel open your project → Storage → connect <b>Upstash for Redis</b>, then redeploy.
          </div>
        )}
        {process.env.VERCEL && !blobEnabled && (
          <div className="mb-6 rounded-2xl bg-white/[0.04] p-4 text-sm text-bone/70 hairline">
            Image uploads are temporary. In Vercel open your project → Storage → create a <b>Blob</b> store and connect it, then redeploy.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
