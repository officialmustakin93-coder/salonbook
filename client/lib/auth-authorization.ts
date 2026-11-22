import "server-only";
import { auth } from "@/lib/auth";
import { isSalonBookAdmin } from "@/lib/auth-policy";

export async function requireAdminSession(headers: Headers) {
  const session = await auth.api.getSession({ headers });

  if (!session) {
    return { authorized: false as const, status: 401 as const };
  }

  if (!isSalonBookAdmin(session.user)) {
    return { authorized: false as const, status: 403 as const };
  }

  return { authorized: true as const, status: 200 as const, session };
}

export async function requireVerifiedUserSession(headers: Headers) {
  const session = await auth.api.getSession({ headers });

  if (!session) {
    return { authorized: false as const, status: 401 as const };
  }

  if (!session.user.emailVerified) {
    return { authorized: false as const, status: 403 as const };
  }

  return { authorized: true as const, status: 200 as const, session };
}
