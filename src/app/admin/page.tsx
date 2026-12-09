import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await ensureBootstrapped();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient />;
}
