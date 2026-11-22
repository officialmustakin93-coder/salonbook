import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import { AdminBookingStatusControl } from "@/components/admin-booking-status-control";
import AdminSidebar from "@/components/admin-sidebar";
import styles from "@/components/admin-dashboard.module.css";
import { getAdminBookings, AdminBackendError } from "@/lib/admin-backend";
import {
  isAdminBookingStatusFilter,
  type AdminBooking,
  type AdminBookingStatusFilter,
} from "@/lib/admin-booking-types";
import { requireAdminSession } from "@/lib/auth-authorization";

const pageSize = 20;

type AdminPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | undefined): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= 1_000_000
    ? page
    : 1;
}

function pageHref(status: AdminBookingStatusFilter, page: number): string {
  const query = new URLSearchParams({ status, page: String(page) });
  return `/admin?${query.toString()}`;
}

function BookingCard({ booking }: { booking: AdminBooking }) {
  const statusClass =
    booking.status === "pending"
      ? styles.pending
      : booking.status === "confirmed"
        ? styles.confirmed
        : styles.cancelled;

  return (
    <article className={styles.bookingCard}>
      <header className={styles.bookingHeader}>
        <div>
          <h2>{booking.customerName}</h2>
          <a href={`mailto:${booking.email}`}>{booking.email}</a>
          <a href={`tel:${booking.phone}`}>{booking.phone}</a>
        </div>
        <span className={`${styles.status} ${statusClass}`}>
          {booking.status}
        </span>
      </header>
      <dl className={styles.bookingDetails}>
        <div>
          <dt>Salon</dt>
          <dd>{booking.salon ?? "Salon unavailable"}</dd>
        </div>
        <div>
          <dt>Specialist</dt>
          <dd>{booking.specialist ?? "Specialist unavailable"}</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{booking.service ?? "Service unavailable"}</dd>
        </div>
        <div>
          <dt>Appointment date</dt>
          <dd>
            <time dateTime={booking.appointmentDate}>
              {booking.appointmentDate}
            </time>
          </dd>
        </div>
        <div>
          <dt>Appointment time</dt>
          <dd>
            <time dateTime={booking.appointmentTime}>
              {booking.appointmentTime}
            </time>
          </dd>
        </div>
      </dl>
      <AdminBookingStatusControl
        bookingId={booking.id}
        status={booking.status}
      />
    </article>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) unauthorized();
    forbidden();
  }

  const params = await searchParams;
  const requestedStatus = firstValue(params.status);
  const status = isAdminBookingStatusFilter(requestedStatus)
    ? requestedStatus
    : "all";
  const page = parsePage(firstValue(params.page));

  let bookings: AdminBooking[] = [];
  let total = 0;
  let totalPages = 0;
  let loadError: string | null = null;

  try {
    const result = await getAdminBookings(authorization.session.user.id, {
      status,
      page,
      pageSize,
    });
    bookings = result.bookings;
    total = result.total;
    totalPages = result.totalPages;
  } catch (error) {
    if (!(error instanceof AdminBackendError)) throw error;
    loadError = error.message;
  }

  return (
    <div className={styles.adminLayout}>
      <AdminSidebar />
      <div className={styles.adminContent}>
        <section className={styles.page} aria-labelledby="admin-heading">
      <header className={styles.pageHeader}>
        <span className="eyebrow">SalonBook Administration</span>
        <h1 id="admin-heading">Booking dashboard</h1>
        <p>Review appointments and keep booking statuses up to date.</p>
      </header>

      <form className={styles.filters} method="get">
        <label>
          <span>Booking status</span>
          <select name="status" defaultValue={status}>
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <input type="hidden" name="page" value="1" />
        <button type="submit">Apply filter</button>
      </form>

      {loadError ? (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      ) : (
        <>
          <p className={styles.resultCount}>
            {total} {total === 1 ? "booking" : "bookings"}
          </p>
          {bookings.length > 0 ? (
            <div className={styles.bookingList}>
              {bookings.map((booking) => (
                <BookingCard booking={booking} key={booking.id} />
              ))}
            </div>
          ) : (
            <p className={styles.emptyState}>No bookings match this filter.</p>
          )}

          <nav className={styles.pagination} aria-label="Booking pages">
            <span>
              Page {page} of {Math.max(totalPages, 1)}
            </span>
            <div>
              {page > 1 && (
                <a href={pageHref(status, page - 1)}>Previous</a>
              )}
              {page < totalPages && (
                <a href={pageHref(status, page + 1)}>Next</a>
              )}
            </div>
          </nav>
        </>
      )}
        </section>
      </div>
    </div>
  );
}
