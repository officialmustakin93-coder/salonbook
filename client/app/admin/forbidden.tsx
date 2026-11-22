import Link from "next/link";
import styles from "@/components/admin-dashboard.module.css";

export default function ForbiddenPage() {
  return (
    <section className={styles.accessState}>
      <span className="eyebrow">403 — Forbidden</span>
      <h1>Administrator access required</h1>
      <p>Your account does not have permission to view booking administration.</p>
      <Link href="/">Return to SalonBook</Link>
    </section>
  );
}
