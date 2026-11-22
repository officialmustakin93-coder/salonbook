import {
  cancelCustomerBooking,
  CustomerBackendError,
} from "@/lib/customer-backend";
import { requireVerifiedUserSession } from "@/lib/auth-authorization";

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
  const authorization = await requireVerifiedUserSession(request.headers);
  if (!authorization.authorized) {
    return Response.json(
      {
        error:
          authorization.status === 401
            ? "Authentication is required."
            : "Verify your email address to manage your bookings.",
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

  try {
    const result = await cancelCustomerBooking(
      authorization.session.user.id,
      authorization.session.user.email,
      id,
    );
    return Response.json(
      { data: result },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof CustomerBackendError) {
      return Response.json(
        { error: error.message },
        { status: error.statusCode },
      );
    }
    throw error;
  }
}
