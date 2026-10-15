import { getMaskedIntegrations, integrationStatus } from "@/lib/integrations";
import { IntegrationsEditor } from "@/components/admin/IntegrationsEditor";

export const dynamic = "force-dynamic";

export default async function IntegrationsPage() {
  return <IntegrationsEditor initial={await getMaskedIntegrations()} initialStatus={await integrationStatus()} />;
}
