"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

function getErrorMessage(code: string | undefined): string {
  switch (code) {
    case "UNAUTHORIZED":
      return "Please sign in again before setting a password.";
    case "PASSWORD_ALREADY_SET":
      return "An email and password sign-in is already set up for this account.";
    case "PASSWORD_TOO_SHORT":
      return "Choose a longer password.";
    case "PASSWORD_TOO_LONG":
      return "Choose a shorter password.";
    case "INVALID_ORIGIN":
      return "This request could not be verified. Refresh the page and try again.";
    default:
      return "Could not set a password. Please try again.";
  }
}

export default function PasswordSetupForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmation = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmation) {
      setStatusMessage("");
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/account/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ newPassword }),
      });
      const result: unknown = await response.json();
      const code =
        result &&
        typeof result === "object" &&
        "code" in result &&
        typeof result.code === "string"
          ? result.code
          : undefined;

      if (!response.ok) {
        setErrorMessage(getErrorMessage(code));
        return;
      }

      form.reset();
      setIsPasswordVisible(false);
      setIsConfirmationVisible(false);
      setStatusMessage("Email and password sign-in is now set up for this account.");
    } catch {
      setErrorMessage("Could not set a password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className={authClass("form")} onSubmit={handleSubmit}>
      <label className={authClass("field")}>
        <span>New Password</span>
        <div className={authClass("passwordInput")}>
          <input
            name="newPassword"
            type={isPasswordVisible ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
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
      </label>
      <label className={authClass("field")}>
        <span>Confirm Password</span>
        <div className={authClass("passwordInput")}>
          <input
            name="confirmPassword"
            type={isConfirmationVisible ? "text" : "password"}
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
              isConfirmationVisible
                ? "Hide confirmation password"
                : "Show confirmation password"
            }
            aria-pressed={isConfirmationVisible}
            onClick={() => setIsConfirmationVisible((visible) => !visible)}
            disabled={isLoading}
          >
            <Icon
              name={isConfirmationVisible ? "eye-off" : "eye"}
              size={18}
            />
          </button>
        </div>
      </label>
      <button
        className={authClass("submitButton")}
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? "Setting password…" : "Set Password"}
      </button>
      {statusMessage && (
        <p className={authClass("status")} role="status">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className={authClass("error")} role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
