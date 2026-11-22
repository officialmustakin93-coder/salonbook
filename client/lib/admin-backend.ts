import "server-only";

import { createHash, createHmac, randomUUID } from "node:crypto";
import type {
  AdminBooking,
  AdminBookingStatus,
  AdminBookingStatusFilter,
  AdminBookingsPage,
} from "@/lib/admin-booking-types";

const assertionLifetimeSeconds = 30;

type AdminRequestMethod = "GET" | "PATCH";

type AdminAssertion = {
  iss: "salonbook-next";
  aud: "salonbook-express-admin";
  sub: string;
  role: "admin";
  method: AdminRequestMethod;
  target: string;
  bodyHash: string;
  iat: number;
  exp: number;
  jti: string;
};

export class AdminBackendError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AdminBackendError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAdminBooking(value: unknown): value is AdminBooking {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.customerName === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    (typeof value.salon === "string" || value.salon === null) &&
    (typeof value.specialist === "string" || value.specialist === null) &&
    (typeof value.service === "string" || value.service === null) &&
    typeof value.appointmentDate === "string" &&
    typeof value.appointmentTime === "string" &&
    (value.status === "pending" ||
      value.status === "confirmed" ||
      value.status === "cancelled")
  );
}

function isAdminBookingsPage(value: unknown): value is AdminBookingsPage {
  if (!isRecord(value) || !Array.isArray(value.bookings)) return false;
  return (
    value.bookings.every(isAdminBooking) &&
    typeof value.total === "number" &&
    typeof value.page === "number" &&
    typeof value.pageSize === "number" &&
    typeof value.totalPages === "number"
  );
}

function isBookingStatusResult(
  value: unknown,
  id: string,
  status: AdminBookingStatus,
): value is { id: string; status: AdminBookingStatus } {
  return (
    isRecord(value) &&
    value.id === id &&
    value.status === status
  );
}

function createAssertion(
  secret: string,
  userId: string,
  method: AdminRequestMethod,
  target: string,
  bodyText: string | undefined,
): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const assertion: AdminAssertion = {
    iss: "salonbook-next",
    aud: "salonbook-express-admin",
    sub: userId,
    role: "admin",
    method,
    target,
    bodyHash: createHash("sha256")
      .update(bodyText ?? "")
      .digest("base64url"),
    iat: issuedAt,
    exp: issuedAt + assertionLifetimeSeconds,
    jti: randomUUID(),
  };
  const encodedPayload = Buffer.from(JSON.stringify(assertion)).toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

async function requestAdminBackend<T>(
  userId: string,
  method: AdminRequestMethod,
  path: string,
  body: Record<string, string> | undefined,
  isExpectedData: (value: unknown) => value is T,
): Promise<T> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  const secret = process.env.SALONBOOK_ADMIN_ASSERTION_SECRET;
  if (
    !apiBaseUrl ||
    !secret ||
    Buffer.byteLength(secret, "utf8") < 32 ||
    !userId
  ) {
    throw new AdminBackendError(
      "The admin service is not configured.",
      503,
    );
  }

  const bodyText = body === undefined ? undefined : JSON.stringify(body);
  const url = new URL(`${apiBaseUrl}${path}`);
  const target = `${url.pathname}${url.search}`;
  const assertion = createAssertion(
    secret,
    userId,
    method,
    target,
    bodyText,
  );
  const headers = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${assertion}`,
  });
  if (bodyText !== undefined) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: bodyText,
      cache: "no-store",
    });
  } catch {
    throw new AdminBackendError(
      "The admin booking service could not be reached.",
      502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AdminBackendError(
      "The admin booking service returned an invalid response.",
      502,
    );
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "The admin booking request failed.";
    throw new AdminBackendError(message, response.status);
  }

  if (!isRecord(payload) || !isExpectedData(payload.data)) {
    throw new AdminBackendError(
      "The admin booking service returned invalid data.",
      502,
    );
  }

  return payload.data;
}

export function getAdminBookings(
  userId: string,
  options: {
    status: AdminBookingStatusFilter;
    page: number;
    pageSize: number;
  },
): Promise<AdminBookingsPage> {
  const query = new URLSearchParams({
    status: options.status,
    page: String(options.page),
    pageSize: String(options.pageSize),
  });
  return requestAdminBackend(
    userId,
    "GET",
    `/api/admin/bookings?${query.toString()}`,
    undefined,
    isAdminBookingsPage,
  );
}

export function setAdminBookingStatus(
  userId: string,
  bookingId: string,
  status: AdminBookingStatus,
): Promise<{ id: string; status: AdminBookingStatus }> {
  return requestAdminBackend(
    userId,
    "PATCH",
    `/api/admin/bookings/${encodeURIComponent(bookingId)}/status`,
    { status },
    (value): value is { id: string; status: AdminBookingStatus } =>
      isBookingStatusResult(value, bookingId, status),
  );
}
