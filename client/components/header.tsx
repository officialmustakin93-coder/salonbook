"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { authClient } from "@/lib/auth-client";

const navigationLinks = [
  { href: "/services", label: "Services" },
  { href: "/barbers", label: "Professionals" },
  { href: "/account", label: "Appointments" },
];

export function Header() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [adminAccessCheck, setAdminAccessCheck] = useState<{
    sessionKey: string;
    isAdmin: boolean | null;
  } | null>(null);
  const [authActionError, setAuthActionError] = useState("");
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const sessionKey = session?.user
    ? `${session.user.id}:${session.user.email}:${session.user.emailVerified}:${session.user.updatedAt}`
    : null;
  const showAdminDashboard =
    !isPending &&
    sessionKey !== null &&
    adminAccessCheck?.sessionKey === sessionKey &&
    adminAccessCheck.isAdmin;
  const showCustomerDashboard =
    !isPending &&
    sessionKey !== null &&
    adminAccessCheck?.sessionKey === sessionKey &&
    adminAccessCheck.isAdmin === false;

  useEffect(() => {
    if (isPending || !sessionKey || !isAccountMenuOpen) return;

    const currentSessionKey = sessionKey;
    let isCurrent = true;

    async function checkAdminAccess() {
      try {
        const response = await fetch("/api/admin/access", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!response.ok) {
          throw new Error("Administrator access could not be verified.");
        }

        const result: unknown = await response.json();
        if (
          typeof result !== "object" ||
          result === null ||
          !("isAdmin" in result) ||
          typeof result.isAdmin !== "boolean"
        ) {
          throw new Error("The administrator access response was invalid.");
        }

        if (isCurrent) {
          setAdminAccessCheck({
            sessionKey: currentSessionKey,
            isAdmin: result.isAdmin,
          });
          setAuthActionError("");
        }
      } catch {
        if (isCurrent) {
          setAdminAccessCheck({ sessionKey: currentSessionKey, isAdmin: null });
          setAuthActionError(
            "Administrator access could not be verified. Please reload and try again.",
          );
        }
      }
    }

    void checkAdminAccess();

    return () => {
      isCurrent = false;
    };
  }, [isAccountMenuOpen, isPending, sessionKey]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setAuthActionError("");
    setIsMenuOpen(false);
    setIsAccountMenuOpen(false);

    try {
      const result = await authClient.signOut();
      if (result.error) {
        throw new Error(result.error.message || "Unable to sign out.");
      }

      await refetch();
      router.replace("/account?mode=sign-in");
      router.refresh();
    } catch (error) {
      setAuthActionError(
        error instanceof Error ? error.message : "Unable to sign out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !accountMenuRef.current?.contains(event.target)
      ) {
        setIsAccountMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsAccountMenuOpen(false);
        accountTriggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isAccountMenuOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="SalonBook home">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span>SalonBook</span>
        </Link>
        <nav className="nav-links" aria-label="Primary navigation">
          {navigationLinks.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {!isPending &&
            (session?.user ? (
              <div className="header-account-menu" ref={accountMenuRef}>
                <button
                  ref={accountTriggerRef}
                  className="header-account-trigger"
                  type="button"
                  aria-expanded={isAccountMenuOpen}
                  aria-controls="header-account-dropdown"
                  aria-haspopup="true"
                  onClick={() => {
                    const willOpen = !isAccountMenuOpen;
                    if (willOpen) {
                      setAdminAccessCheck(null);
                      setAuthActionError("");
                    }
                    setIsAccountMenuOpen(willOpen);
                  }}
                >
                  {session.user.name}
                </button>
                <nav
                  className="header-account-dropdown"
                  id="header-account-dropdown"
                  aria-label="Account menu"
                  hidden={!isAccountMenuOpen}
                >
                  <Link
                    href="/account#profile"
                    onClick={() => setIsAccountMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  {showAdminDashboard && (
                    <Link
                      href="/admin"
                      onClick={() => setIsAccountMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  {showCustomerDashboard && (
                    <Link
                      href="/account#bookings"
                      onClick={() => setIsAccountMenuOpen(false)}
                    >
                      Customer Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? "Signing out…" : "Sign Out"}
                  </button>
                </nav>
              </div>
            ) : (
              <>
                <Link href="/account?mode=sign-in">Sign in</Link>
                <Link href="/account?mode=sign-up">Sign up</Link>
              </>
            ))}
          <Link href="/booking">Book now</Link>
        </div>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? "close" : "menu"} size={22} />
        </button>
      </div>
      {authActionError && (
        <p className="header-auth-error" role="alert">
          {authActionError}
        </p>
      )}
      <nav
        className={`mobile-nav-panel${isMenuOpen ? " is-open" : ""}`}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!isMenuOpen}
      >
        {navigationLinks.map((link) => (
          <Link
            href={link.href}
            key={link.href}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={() => setIsMenuOpen(false)}
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
        {!isPending &&
          !session?.user && (
            <>
              <Link
                href="/account?mode=sign-in"
                tabIndex={isMenuOpen ? 0 : -1}
                onClick={() => setIsMenuOpen(false)}
              >
                Sign in
                <span aria-hidden="true">↗</span>
              </Link>
              <Link
                href="/account?mode=sign-up"
                tabIndex={isMenuOpen ? 0 : -1}
                onClick={() => setIsMenuOpen(false)}
              >
                Sign up
                <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        <Link
          className="mobile-book-link"
          href="/booking"
          tabIndex={isMenuOpen ? 0 : -1}
          onClick={() => setIsMenuOpen(false)}
        >
          Book an appointment
          <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}
