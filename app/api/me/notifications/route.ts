import { withUser } from "@/lib/withUser";

export async function POST() {
  return withUser((u) => {
    u.notifications.forEach((n) => (n.read = true));
  });
}
