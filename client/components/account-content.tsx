"use client";

import { useState } from "react";
import AuthForm from "@/components/auth-form";
import CustomerBookings from "@/components/customer-bookings";
import PasswordSetupForm from "@/components/password-setup-form";
import { authClient } from "@/lib/auth-client";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

export default function AccountContent({
  hasGoogleError,
  initialMode,
}: {
  hasGoogleError: boolean;
  initialMode: "sign-in" | "sign-up";
}) {
  const { data: session, isPending, error } = authClient.useSession();
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  if (isPending) {
    return (
      <p className={authClass("sessionMessage")} role="status">
        Checking your account…
      </p>
    );
  }

  if (!session) {
    return (
      <div className={authClass("authContent")}>
        {error && (
          <p className={authClass("error")} role="alert">
            We could not verify your account session. You can still try signing in.
          </p>
        )}
        <AuthForm
          key={initialMode}
          hasGoogleError={hasGoogleError}
          initialMode={initialMode}
        />
      </div>
    );
  }

  const displayName = session.user.name.trim() || session.user.email;
  const userEmail = session.user.email;

  async function resendVerificationEmail() {
    setResending(true);
    setResendStatus(null);
    try {
      const response = await fetch("/api/auth/send-verification-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: userEmail }),
      });
      if (!response.ok) {
        const result = await response.json();
        setResendStatus({
          message: result.message || "Failed to send verification email.",
          type: "error",
        });
        return;
      }
      setResendStatus({
        message: "Verification email sent. Please check your inbox.",
        type: "success",
      });
    } catch {
      setResendStatus({
        message: "Failed to send verification email. Please try again.",
        type: "error",
      });
    } finally {
      setResending(false);
    }
  }

  return (
    <div className={authClass("dashboardGrid")}>
      <section className={authClass("profileSummary")} aria-label="Account profile">
        <p>Welcome back</p>
        <h2>{displayName}</h2>
        <p>{session.user.email}</p>
        {!session.user.emailVerified && (
          <div className={authClass("verificationNotice")}>
            <p>
              Your email address is not yet verified. Verify it to view and manage
              your bookings.
            </p>
            <button
              className={`${authClass("submitButton")} ${authClass("resendVerificationButton")}`}
              onClick={resendVerificationEmail}
              disabled={resending}
            >
              {resending ? "Sending…" : "Resend Verification Email"}
            </button>
            {resendStatus && (
              <p
                className={authClass(
                  resendStatus.type === "success" ? "status" : "error",
                )}
                role={resendStatus.type === "success" ? "status" : "alert"}
              >
                {resendStatus.message}
              </p>
            )}
          </div>
        )}
      </section>
      <section
        className={`${authClass("dashboardCard")} ${authClass("passwordSetupCard")}`}
        aria-labelledby="password-setup-heading"
      >
        <div>
          <h2 id="password-setup-heading">Email and password sign-in</h2>
          <p>
            Add a password to sign in with email as well as Google. This is
            linked to your existing account and will not create a new one.
          </p>
        </div>
        <PasswordSetupForm />
      </section>
      <CustomerBookings />
      <section className={authClass("dashboardCard")} id="profile">
        <div>
          <h2>Profile</h2>
          <p>{displayName}</p>
          <p>{session.user.email}</p>
        </div>
      </section>
    </div>
  );
}
