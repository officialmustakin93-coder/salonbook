import type { Metadata } from "next";
import AccountContent from "@/components/account-content";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in or create a SalonBook account.",
};

type AccountPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const initialMode =
    params.mode === "sign-up" ? "sign-up" : "sign-in";

  return (
    <div className={authClass("pageShell")}>
      <header className={authClass("pageHeading")}>
        <span className="eyebrow">My SalonBook</span>
        <h1>Your appointments, all in one place.</h1>
        <p>Sign in or create an account to continue with SalonBook.</p>
      </header>
      <AccountContent
        hasGoogleError={params.authError === "google"}
        initialMode={initialMode}
      />
    </div>
  );
}
