import { getContent } from "@/lib/store";
import { SectionsEditor } from "@/components/admin/SectionsEditor";

export default async function SectionsPage() {
  const { settings } = await getContent();
  return <SectionsEditor settings={settings} />;
}
