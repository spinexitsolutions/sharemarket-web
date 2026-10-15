import { listUploads } from "@/lib/uploads";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  return <MediaLibrary initial={await listUploads()} />;
}
