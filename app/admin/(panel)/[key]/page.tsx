import { notFound } from "next/navigation";
import { getContent } from "@/lib/store";
import { collections, singletons } from "@/lib/schema";
import type { CollectionKey, SingletonKey } from "@/lib/types";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { SingletonEditor } from "@/components/admin/SingletonEditor";

export default async function EditorPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const content = await getContent();

  if (key in singletons) {
    const k = key as SingletonKey;
    return <SingletonEditor key={k} contentKey={k} schema={singletons[k]} initial={content[k] as unknown as Record<string, unknown>} />;
  }
  if (key in collections) {
    const k = key as CollectionKey;
    return <CollectionEditor key={k} contentKey={k} schema={collections[k]} initial={content[k] as unknown as (Record<string, unknown> & { id: string })[]} />;
  }
  notFound();
}
