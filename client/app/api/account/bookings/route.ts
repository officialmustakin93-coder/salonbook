import {
  CustomerBackendError,
  getCustomerBookings,
} from "@/lib/customer-backend";
import { requireVerifiedUserSession } from "@/lib/auth-authorization";

export async function GET(request: Request) {
  const authorization = await requireVerifiedUserSession(request.headers);
  if (!authorization.authorized) {
    return Response.json(
      {
        error:
          authorization.status === 401
            ? "Authentication is required."
            : "Verify your email address to view your bookings.",
      },
      {
        status: authorization.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const result = await getCustomerBookings(
      authorization.session.user.id,
      authorization.session.user.email,
    );
    return Response.json(
      { data: result },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof CustomerBackendError) {
      return Response.json(
        { error: error.message },
        {
          status: error.statusCode,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }
    throw error;
  }
}
