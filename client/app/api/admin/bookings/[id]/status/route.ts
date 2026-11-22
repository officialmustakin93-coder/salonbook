import { AdminBackendError, setAdminBookingStatus } from "@/lib/admin-backend";
import { requireAdminSession } from "@/lib/auth-authorization";
import type { AdminBookingStatus } from "@/lib/admin-booking-types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAdminBookingStatus(
  value: unknown,
): value is AdminBookingStatus {
  return value === "confirmed" || value === "cancelled";
}

function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!origin || !baseURL) return false;

  try {
    return new URL(origin).origin === new URL(baseURL).origin;
  } catch {
    return false;
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorization = await requireAdminSession(request.headers);
  if (!authorization.authorized) {
    return Response.json(
      {
        error:
          authorization.status === 401
            ? "Authentication is required."
            : "Administrator access is required.",
      },
      { status: authorization.status },
    );
  }

  if (!hasTrustedOrigin(request)) {
    return Response.json({ error: "Request origin is not allowed." }, { status: 403 });
  }

  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ error: "Invalid booking ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    Object.keys(body).some((field) => field !== "status") ||
    !isAdminBookingStatus(body.status)
  ) {
    return Response.json(
      { error: "Status must be confirmed or cancelled." },
      { status: 400 },
    );
  }

  try {
    const result = await setAdminBookingStatus(
      authorization.session.user.id,
      id,
      body.status,
    );
    return Response.json({ data: result });
  } catch (error) {
    if (error instanceof AdminBackendError) {
      return Response.json(
        { error: error.message },
        { status: error.statusCode },
      );
    }
    throw error;
  }
}
