import { getLeads } from "@/lib/store";
import { LeadsTable } from "@/components/admin/LeadsTable";

export default async function LeadsPage() {
  return <LeadsTable initial={await getLeads()} />;
}
