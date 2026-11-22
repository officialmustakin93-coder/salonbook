"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminBookingStatus } from "@/lib/admin-booking-types";
import styles from "@/components/admin-dashboard.module.css";

export function AdminBookingStatusControl({
  bookingId,
  status,
}: {
  bookingId: string;
  status: AdminBookingStatus;
}) {
  const router = useRouter();
  const [pendingStatus, setPendingStatus] =
    useState<AdminBookingStatus | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function updateStatus(nextStatus: AdminBookingStatus) {
    setPendingStatus(nextStatus);
    setErrorMessage("");

    try {
      const response = await fetch(
        `/api/admin/bookings/${encodeURIComponent(bookingId)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      if (!response.ok) {
        const result: unknown = await response.json();
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Booking status could not be updated.";
        setErrorMessage(message);
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("Booking status could not be updated. Please try again.");
    } finally {
      setPendingStatus(null);
    }
  }

  return (
    <div className={styles.statusActions}>
      {status !== "confirmed" && (
        <button
          className={`${styles.actionButton} ${styles.confirmAction}`}
          type="button"
          disabled={pendingStatus !== null}
          onClick={() => updateStatus("confirmed")}
        >
          {pendingStatus === "confirmed" ? "Updating…" : "Confirm"}
        </button>
      )}
      {status !== "cancelled" && (
        <button
          className={`${styles.actionButton} ${styles.cancelAction}`}
          type="button"
          disabled={pendingStatus !== null}
          onClick={() => updateStatus("cancelled")}
        >
          {pendingStatus === "cancelled" ? "Updating…" : "Cancel"}
        </button>
      )}
      {errorMessage && (
        <p className={styles.actionError} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
