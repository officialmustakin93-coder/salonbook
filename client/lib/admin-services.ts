import "server-only";

import { createHash, createHmac, randomUUID } from "node:crypto";
import {
  AdminServicesPage,
  CreateServiceInput,
  DeleteServiceResult,
  isAdminServicesPage,
  isDeleteServiceResult,
  isServiceResult,
  ServiceResult,
  UpdateServiceInput,
} from "@/lib/admin-service-types";

const assertionLifetimeSeconds = 30;

type AdminRequestMethod = "GET" | "PATCH" | "POST" | "DELETE";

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

export class AdminServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AdminServiceError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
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

async function requestAdminServiceBackend<T>(
  userId: string,
  method: AdminRequestMethod,
  path: string,
  body: Record<string, unknown> | undefined,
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
    throw new AdminServiceError(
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
    throw new AdminServiceError(
      "The admin service could not be reached.",
      502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AdminServiceError(
      "The admin service returned an invalid response.",
      502,
    );
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "The admin service request failed.";
    throw new AdminServiceError(message, response.status);
  }

  if (!isRecord(payload) || !isExpectedData(payload.data)) {
    throw new AdminServiceError(
      "The admin service returned invalid data.",
      502,
    );
  }

  return payload.data;
}

export function getAdminServices(
  userId: string,
): Promise<AdminServicesPage> {
  return requestAdminServiceBackend(
    userId,
    "GET",
    "/api/admin/services",
    undefined,
    isAdminServicesPage,
  );
}

export function createAdminService(
  userId: string,
  input: CreateServiceInput,
): Promise<ServiceResult> {
  return requestAdminServiceBackend(
    userId,
    "POST",
    "/api/admin/services",
    input,
    isServiceResult,
  );
}

export function updateAdminService(
  userId: string,
  serviceId: string,
  input: UpdateServiceInput,
): Promise<ServiceResult> {
  return requestAdminServiceBackend(
    userId,
    "PATCH",
    `/api/admin/services/${encodeURIComponent(serviceId)}`,
    input,
    isServiceResult,
  );
}

export function deleteAdminService(
  userId: string,
  serviceId: string,
): Promise<DeleteServiceResult> {
  return requestAdminServiceBackend(
    userId,
    "DELETE",
    `/api/admin/services/${encodeURIComponent(serviceId)}`,
    undefined,
    isDeleteServiceResult,
  );
}
