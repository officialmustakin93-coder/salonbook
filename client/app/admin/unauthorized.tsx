import Link from "next/link";
import styles from "@/components/admin-dashboard.module.css";

export default function UnauthorizedPage() {
  return (
    <section className={styles.accessState}>
      <span className="eyebrow">401 — Sign in required</span>
      <h1>Sign in to continue</h1>
      <p>Sign in to your SalonBook account to continue.</p>
      <Link href="/account">Go to sign in</Link>
    </section>
  );
}
