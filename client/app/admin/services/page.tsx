import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import AdminSidebar from "@/components/admin-sidebar";
import AdminServiceManager from "@/components/admin-service-manager";
import styles from "@/components/admin-dashboard.module.css";
import { requireAdminSession } from "@/lib/auth-authorization";

export default async function AdminServicesPage() {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) unauthorized();
    forbidden();
  }

  return (
    <div className={styles.adminLayout}>
      <AdminSidebar />
      <div className={styles.adminContent}>
        <AdminServiceManager />
      </div>
    </div>
  );
}
