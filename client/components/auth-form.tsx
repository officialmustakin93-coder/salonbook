"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { authClient } from "@/lib/auth-client";
import styles from "@/components/auth.module.css";

type AuthMode = "sign-in" | "sign-up";

const authClass = (name: string) => styles[name] || name;

export default function AuthForm({
  hasGoogleError,
  initialMode,
}: {
  hasGoogleError: boolean;
  initialMode: AuthMode;
}) {
  const router = useRouter();
  const { refetch: refetchSession } = authClient.useSession();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState(
    hasGoogleError
      ? "Google sign-in could not be completed. Please try again."
      : "",
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (mode === "sign-up" && !name) {
      setStatusMessage("");
      setErrorMessage("Enter your full name.");
      return;
    }

    if (mode === "sign-up" && password !== confirmPassword) {
      setStatusMessage("");
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const result =
        mode === "sign-in"
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({
              name,
              email,
              password,
            });

      if (result.error) {
        throw new Error(result.error.message || "Authentication failed.");
      }

      await refetchSession();

      if (mode === "sign-in") {
        const sessionResult = await authClient.getSession();
        if (sessionResult.error || !sessionResult.data?.user) {
          throw new Error(
            "We couldn't verify your sign-in session. Please try again.",
          );
        }
        setStatusMessage("Signed in. Redirecting…");
      } else {
        setStatusMessage("Account created. Redirecting…");
      }

      router.replace("/account");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Authentication failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setIsLoading(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/account",
        newUserCallbackURL: "/account",
        errorCallbackURL: "/account?authError=google",
        disableRedirect: true,
      });

      if (result.error) {
        throw new Error(result.error.message || "Google sign-in failed.");
      }
      if (!result.data.url) {
        throw new Error("Google sign-in did not return an authorization URL.");
      }

      setStatusMessage("Redirecting to Google…");
      window.location.assign(result.data.url);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Google sign-in failed. Please try again.",
      );
      setIsLoading(false);
    }
  }

  const isSigningUp = mode === "sign-up";

  return (
    <section className={authClass("authPanel")} aria-labelledby="auth-heading">
      <div className={authClass("panelHeading")}>
        <span className="eyebrow">Your SalonBook account</span>
        <h2 id="auth-heading">
          {isSigningUp ? "Create your account" : "Sign in to SalonBook"}
        </h2>
        <p>
          {isSigningUp
            ? "Save your details and keep your appointments close."
            : "Sign in to continue to your appointments and profile."}
        </p>
      </div>

      <button
        className={authClass("googleButton")}
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <span className={authClass("googleMark")} aria-hidden="true">G</span>
        {isLoading ? "Connecting…" : "Continue with Google"}
      </button>
      <p className={authClass("googleNote")}>
        Use the same Google option to sign in or create an account.
      </p>

      <div className={authClass("divider")}><span>or continue with email</span></div>

      <form className={authClass("form")} onSubmit={handleSubmit}>
        {isSigningUp && (
          <label className={authClass("field")}>
            <span>Full Name</span>
            <input
              name="name"
              type="text"
              autoComplete="name"
              minLength={2}
              required
              disabled={isLoading}
              className={authClass("input")}
            />
          </label>
        )}
        <label className={authClass("field")}>
          <span>Email address</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isLoading}
            className={authClass("input")}
          />
        </label>
        <div className={authClass("field")}>
          <label htmlFor="auth-password">Password</label>
          <div className={authClass("passwordInput")}>
            <input
              id="auth-password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete={isSigningUp ? "new-password" : "current-password"}
              minLength={isSigningUp ? 8 : undefined}
              required
              disabled={isLoading}
              className={authClass("input")}
            />
            <button
              className={authClass("passwordToggle")}
              type="button"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              disabled={isLoading}
            >
              <Icon name={isPasswordVisible ? "eye-off" : "eye"} size={18} />
            </button>
          </div>
        </div>
        {isSigningUp && (
          <div className={authClass("field")}>
            <label htmlFor="auth-confirm-password">Confirm Password</label>
            <div className={authClass("passwordInput")}>
              <input
                id="auth-confirm-password"
                name="confirmPassword"
                type={isConfirmPasswordVisible ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                disabled={isLoading}
                className={authClass("input")}
              />
              <button
                className={authClass("passwordToggle")}
                type="button"
                aria-label={
                  isConfirmPasswordVisible
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={isConfirmPasswordVisible}
                onClick={() =>
                  setIsConfirmPasswordVisible((visible) => !visible)
                }
                disabled={isLoading}
              >
                <Icon
                  name={isConfirmPasswordVisible ? "eye-off" : "eye"}
                  size={18}
                />
              </button>
            </div>
          </div>
        )}
        <button className={authClass("submitButton")} type="submit" disabled={isLoading}>
          {isLoading
            ? "Please wait…"
            : isSigningUp
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      {statusMessage && (
        <p className={authClass("status")} role="status">{statusMessage}</p>
      )}
      {errorMessage && (
        <p className={authClass("error")} role="alert">{errorMessage}</p>
      )}

      <p className={authClass("modeToggle")}>
        {isSigningUp ? "Already have an account?" : "New to SalonBook?"}{" "}
        <button
          type="button"
          disabled={isLoading}
          onClick={() => {
            setMode(isSigningUp ? "sign-in" : "sign-up");
            setStatusMessage("");
            setErrorMessage("");
          }}
        >
          {isSigningUp ? "Sign in" : "Create an account"}
        </button>
      </p>
    </section>
  );
}
