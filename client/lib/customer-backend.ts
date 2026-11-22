import "server-only";

import { createHash, createHmac, randomUUID } from "node:crypto";
import type {
  CustomerBooking,
  CustomerBookingStatus,
  CustomerBookings,
} from "@/lib/customer-booking-types";

const assertionLifetimeSeconds = 30;

type CustomerRequestMethod = "GET" | "PATCH";

type CustomerAssertion = {
  iss: "salonbook-next";
  aud: "salonbook-express-customer";
  sub: string;
  role: "authenticated";
  email: string;
  method: CustomerRequestMethod;
  target: string;
  bodyHash: string;
  iat: number;
  exp: number;
  jti: string;
};

export class CustomerBackendError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "CustomerBackendError";
  }
}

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
  if (!isRecord(value)) return false;
  return (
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

function isCustomerBookings(value: unknown): value is CustomerBookings {
  return isRecord(value) &&
    Array.isArray(value.bookings) &&
    value.bookings.every(isCustomerBooking);
}

function isCancelledBooking(
  value: unknown,
  id: string,
): value is { id: string; status: "cancelled" } {
  return (
    isRecord(value) && value.id === id && value.status === "cancelled"
  );
}

function createAssertion(
  secret: string,
  userId: string,
  email: string,
  method: CustomerRequestMethod,
  target: string,
): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const assertion: CustomerAssertion = {
    iss: "salonbook-next",
    aud: "salonbook-express-customer",
    sub: userId,
    role: "authenticated",
    email: email.trim().toLowerCase(),
    method,
    target,
    bodyHash: createHash("sha256").update("").digest("base64url"),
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

async function requestCustomerBackend<T>(
  userId: string,
  email: string,
  method: CustomerRequestMethod,
  path: string,
  isExpectedData: (value: unknown) => value is T,
): Promise<T> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  const secret = process.env.SALONBOOK_ADMIN_ASSERTION_SECRET;
  if (
    !apiBaseUrl ||
    !secret ||
    Buffer.byteLength(secret, "utf8") < 32 ||
    !userId ||
    !email.trim()
  ) {
    throw new CustomerBackendError(
      "The customer booking service is not configured.",
      503,
    );
  }

  const url = new URL(`${apiBaseUrl}${path}`);
  const target = `${url.pathname}${url.search}`;
  const assertion = createAssertion(secret, userId, email, method, target);
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${assertion}`,
      },
      cache: "no-store",
    });
  } catch {
    throw new CustomerBackendError(
      "The customer booking service could not be reached.",
      502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new CustomerBackendError(
      "The customer booking service returned an invalid response.",
      502,
    );
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "The customer booking request failed.";
    throw new CustomerBackendError(message, response.status);
  }

  if (!isRecord(payload) || !isExpectedData(payload.data)) {
    throw new CustomerBackendError(
      "The customer booking service returned invalid data.",
      502,
    );
  }

  return payload.data;
}

export function getCustomerBookings(
  userId: string,
  email: string,
): Promise<CustomerBookings> {
  return requestCustomerBackend(
    userId,
    email,
    "GET",
    "/api/customer/bookings",
    isCustomerBookings,
  );
}

export function cancelCustomerBooking(
  userId: string,
  email: string,
  bookingId: string,
): Promise<{ id: string; status: "cancelled" }> {
  return requestCustomerBackend(
    userId,
    email,
    "PATCH",
    `/api/customer/bookings/${encodeURIComponent(bookingId)}/cancel`,
    (value): value is { id: string; status: "cancelled" } =>
      isCancelledBooking(value, bookingId),
  );
}
