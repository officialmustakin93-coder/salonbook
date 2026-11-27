"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { authClient } from "@/lib/auth-client";
import styles from "@/components/admin-dashboard.module.css";

type IconName =
  | "calendar"
  | "check"
  | "clock"
  | "close"
  | "eye"
  | "eye-off"
  | "flower"
  | "heart"
  | "mail"
  | "menu"
  | "map-pin"
  | "scissors"
  | "shield"
  | "sparkles"
  | "star"
  | "user";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

type BottomItem = NavItem & { action?: never } | {
  label: string;
  icon: IconName;
  action: true;
  href?: never;
};

const adminNavItems: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "sparkles" },
  { href: "/admin/services", label: "Services", icon: "scissors" },
  { href: "/barbers", label: "Professionals", icon: "user" },
  { href: "/admin", label: "Appointments", icon: "calendar" },
];

const adminBottomItems: BottomItem[] = [
  { href: "/account#profile", label: "My Profile", icon: "user" },
  { label: "Sign Out", icon: "close", action: true },
];

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 900);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  async function handleSignOut() {
    setIsOpen(false);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        throw new Error(result.error.message || "Unable to sign out.");
      }
      router.replace("/account?mode=sign-in");
      router.refresh();
    } catch {
      router.replace("/account?mode=sign-in");
      router.refresh();
    }
  }

  const isActive = (href: string) =>
    href === pathname ||
    (href !== "/" && pathname.startsWith(href));

  return (
    <div className={styles.adminLayout}>
      {isMobile && isOpen && (
        <div className={styles.adminOverlay} onClick={() => setIsOpen(false)} />
      )}
      <aside
        className={`${styles.adminSidebar} ${
          isMobile && !isOpen ? styles.sidebarClosed : ""
        }`}
      >
        <div className={styles.sidebarHeader}>
          <Link href="/" className={styles.brandLink} aria-label="SalonBook home">
            <span className={styles.brandMark} aria-hidden="true">
              S
            </span>
            <span>SalonBook</span>
          </Link>
          {isMobile && (
            <button
              className={styles.mobileCloseButton}
              type="button"
              aria-label="Close navigation"
              onClick={() => setIsOpen(false)}
            >
              <Icon name="close" size={20} />
            </button>
          )}
        </div>

        <nav className={styles.sidebarNav} aria-label="Admin navigation">
          {adminNavItems.map((item) => (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={`${styles.navLink} ${
                isActive(item.href) ? styles.navLinkActive : ""
              }`}
              onClick={() => {
                if (isMobile) setIsOpen(false);
              }}
            >
              <Icon name={item.icon} size={18} className={styles.navIcon} />
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarSpacer} />

        <nav className={styles.sidebarBottomNav} aria-label="Account actions">
          {adminBottomItems.map((item) => {
            if (item.action) {
              return (
                <button
                  key={item.label}
                  type="button"
                  className={`${styles.navLink} ${styles.navLinkBottom}`}
                  onClick={handleSignOut}
                  onClickCapture={() => {
                    if (isMobile) setIsOpen(false);
                  }}
                >
                  <Icon name={item.icon} size={18} className={styles.navIcon} />
                  <span className={styles.navLabel}>{item.label}</span>
                </button>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${styles.navLinkBottom}`}
                onClick={() => {
                  if (isMobile) setIsOpen(false);
                }}
              >
                <Icon name={item.icon} size={18} className={styles.navIcon} />
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {session?.user && (
          <p className={styles.sidebarUser}>{session.user.email}</p>
        )}
      </aside>
    </div>
  );
}
