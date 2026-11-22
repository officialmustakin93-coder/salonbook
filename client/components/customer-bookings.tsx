"use client";

import { useEffect, useState } from "react";
import type {
  CustomerBooking,
  CustomerBookingStatus,
} from "@/lib/customer-booking-types";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCustomerBookingStatus(
  value: unknown,
): value is CustomerBookingStatus {
  return (
    value === "pending" || value === "confirmed" || value === "cancelled"
  );
}

function isCustomerBooking(value: unknown): value is CustomerBooking {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.customerName === "string" &&
    (typeof value.salon === "string" || value.salon === null) &&
    (typeof value.specialist === "string" || value.specialist === null) &&
    (typeof value.service === "string" || value.service === null) &&
    typeof value.appointmentDate === "string" &&
    typeof value.appointmentTime === "string" &&
    isCustomerBookingStatus(value.status)
  );
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(date);
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function BookingCard({
  booking,
  cancelling,
  paying,
  onCancel,
  onPay,
}: {
  booking: CustomerBooking;
  cancelling: boolean;
  paying: boolean;
  onCancel: (booking: CustomerBooking) => void;
  onPay: (booking: CustomerBooking) => void;
}) {
  const statusClass =
    booking.status === "pending"
      ? "pendingBadge"
      : booking.status === "confirmed"
        ? "confirmedBadge"
        : "cancelledBadge";

  return (
    <article className={authClass("customerBookingCard")}>
      <header className={authClass("customerBookingHeader")}>
        <div>
          <h3>{booking.service ?? "Salon appointment"}</h3>
          <p>For {booking.customerName}</p>
          <p>
            {booking.salon ?? "Salon unavailable"}
            {booking.specialist ? ` · ${booking.specialist}` : ""}
          </p>
        </div>
        <span
          className={`${authClass("customerBookingStatus")} ${authClass(statusClass)}`}
        >
          {booking.status}
        </span>
      </header>
      <dl className={authClass("customerBookingDetails")}>
        <div>
          <dt>Date</dt>
          <dd>
            <time dateTime={booking.appointmentDate}>
              {formatDate(booking.appointmentDate)}
            </time>
          </dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>
            <time dateTime={booking.appointmentTime}>
              {booking.appointmentTime}
            </time>
          </dd>
        </div>
      </dl>
      {booking.status === "pending" && (
        <button
          className={authClass("cancelBookingButton")}
          type="button"
          disabled={cancelling}
          onClick={() => onCancel(booking)}
        >
          {cancelling ? "Cancelling…" : "Cancel booking"}
        </button>
      )}
      {booking.status === "confirmed" &&
        booking.paymentStatus === "unpaid" && (
          <button
            className={authClass("payBookingButton")}
            type="button"
            disabled={paying}
            onClick={() => onPay(booking)}
          >
            {paying ? "Creating session…" : "Pay Now"}
          </button>
        )}
    </article>
  );
}

export default function CustomerBookings() {
  const [bookings, setBookings] = useState<CustomerBooking[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBookings() {
      try {
        const response = await fetch("/api/account/bookings", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401) {
          throw new Error("Sign in to view your bookings.");
        }
        if (response.status === 403) {
          throw new Error("Verify your email address to view your bookings.");
        }
        const payload: unknown = await response.json();
        const data =
          isRecord(payload) && isRecord(payload.data) ? payload.data : null;
        if (
          !response.ok ||
          !data ||
          !Array.isArray(data.bookings) ||
          !data.bookings.every(isCustomerBooking)
        ) {
          const message =
            isRecord(payload) && typeof payload.error === "string"
              ? payload.error
              : "Your bookings could not be loaded.";
          throw new Error(message);
        }
        setBookings(data.bookings);
      } catch (loadError) {
        if (
          loadError instanceof Error &&
          loadError.name !== "AbortError"
        ) {
          setError(loadError.message);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadBookings();
    return () => controller.abort();
  }, []);

  async function cancelBooking(booking: CustomerBooking) {
    setError(null);
    setNotice(null);
    setCancellingId(booking.id);

    try {
      const response = await fetch(
        `/api/account/bookings/${encodeURIComponent(booking.id)}/cancel`,
        { method: "PATCH" },
      );
      const payload: unknown = await response.json();
      const data =
        isRecord(payload) && isRecord(payload.data) ? payload.data : null;
      if (
        !response.ok ||
        !data ||
        data.id !== booking.id ||
        data.status !== "cancelled"
      ) {
        const message =
          isRecord(payload) && typeof payload.error === "string"
            ? payload.error
            : "This booking could not be cancelled.";
        throw new Error(message);
      }

      setBookings((current) =>
        current?.map((item) =>
          item.id === booking.id ? { ...item, status: "cancelled" } : item,
        ) ?? null,
      );
      setNotice("Your booking has been cancelled.");
    } catch (cancelError) {
      setError(
        cancelError instanceof Error
          ? cancelError.message
          : "This booking could not be cancelled.",
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function payBooking(booking: CustomerBooking) {
    setError(null);
    setNotice(null);
    setPayingId(booking.id);

    try {
      const response = await fetch(
        `/api/customer/bookings/${encodeURIComponent(booking.id)}/checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const payload: unknown = await response.json();
      const data =
        isRecord(payload) && isRecord(payload.data) ? payload.data : null;
      if (
        !response.ok ||
        !data ||
        typeof data.sessionId !== "string" ||
        typeof data.url !== "string"
      ) {
        const message =
          isRecord(payload) && typeof payload.error === "string"
            ? payload.error
            : "Could not create a checkout session.";
        throw new Error(message);
      }

      window.location.assign(data.url);
    } catch (payError) {
      setError(
        payError instanceof Error
          ? payError.message
          : "This booking could not be paid for.",
      );
    } finally {
      setPayingId(null);
    }
  }

  const today = localDateKey(new Date());
  const upcomingBookings =
    bookings?.filter(
      (booking) =>
        booking.appointmentDate >= today && booking.status !== "cancelled",
    ) ?? [];
  const pastBookings =
    bookings?.filter(
      (booking) =>
        booking.appointmentDate < today && booking.status !== "cancelled",
    ) ?? [];
  const cancelledBookings =
    bookings?.filter((booking) => booking.status === "cancelled") ?? [];

  const showEmptyMessages = bookings !== null;

  return (
    <section
      className={authClass("bookingDashboard")}
      id="bookings"
      aria-label="Your bookings"
      aria-busy={isLoading}
    >
      {error && (
        <p className={authClass("error")} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={authClass("status")} role="status">
          {notice}
        </p>
      )}
      {isLoading && (
        <p className={authClass("sessionMessage")} role="status">
          Loading your bookings…
        </p>
      )}
      <BookingSection
        title="Upcoming"
        bookings={upcomingBookings}
        cancellingId={cancellingId}
        payingId={payingId}
        emptyMessage="You have no upcoming appointments."
        showEmptyMessage={showEmptyMessages}
        onCancel={cancelBooking}
        onPay={payBooking}
      />
      <BookingSection
        title="Past Visits"
        bookings={pastBookings}
        cancellingId={cancellingId}
        payingId={payingId}
        emptyMessage="Your past appointments will appear here."
        showEmptyMessage={showEmptyMessages}
        onCancel={cancelBooking}
        onPay={payBooking}
      />
      <BookingSection
        title="Cancelled"
        bookings={cancelledBookings}
        cancellingId={cancellingId}
        payingId={payingId}
        emptyMessage="You have no cancelled appointments."
        showEmptyMessage={showEmptyMessages}
        onCancel={cancelBooking}
        onPay={payBooking}
      />
    </section>
  );
}

function BookingSection({
  title,
  bookings,
  cancellingId,
  payingId,
  emptyMessage,
  showEmptyMessage,
  onCancel,
  onPay,
}: {
  title: string;
  bookings: CustomerBooking[];
  cancellingId: string | null;
  payingId: string | null;
  emptyMessage: string;
  showEmptyMessage: boolean;
  onCancel: (booking: CustomerBooking) => void;
  onPay: (booking: CustomerBooking) => void;
}) {
  return (
    <section className={authClass("dashboardCard")} aria-label={title}>
      <h2>{title}</h2>
      {bookings.length === 0 ? (
        showEmptyMessage ? <p>{emptyMessage}</p> : null
      ) : (
        <div className={authClass("customerBookingList")}>
          {bookings.map((booking) => (
            <BookingCard
              booking={booking}
              cancelling={cancellingId !== null}
              paying={payingId === booking.id}
              key={booking.id}
              onCancel={onCancel}
              onPay={onPay}
            />
          ))}
        </div>
      )}
    </section>
  );
}
