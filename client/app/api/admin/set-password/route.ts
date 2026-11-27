import { APIError } from "better-auth/api";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createAuth } from "@/lib/auth";

function hasTrustedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!origin || !baseURL) return false;
  try {
    return new URL(origin).origin === new URL(baseURL).origin;
  } catch {
    return false;
  }
}

function readBody(body: unknown): { newPassword: string; userId?: string } | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const fields = body as Record<string, unknown>;
  if (typeof fields.newPassword !== "string") return null;
  if (fields.userId !== undefined && typeof fields.userId !== "string") return null;
  const extra = Object.keys(fields).filter((k) => k !== "newPassword" && k !== "userId");
  if (extra.length > 0) return null;
  return { newPassword: fields.newPassword, userId: fields.userId as string | undefined };
}

export async function POST(request: NextRequest) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ code: "INVALID_ORIGIN" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ code: "INVALID_CONTENT_TYPE" }, { status: 415 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "INVALID_BODY" }, { status: 400 });
  }
  const parsed = readBody(body);
  if (!parsed) {
    return NextResponse.json({ code: "INVALID_BODY" }, { status: 400 });
  }

  const { auth } = await createAuth();
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return NextResponse.json({ code: "UNAUTHORIZED" }, { status: 401 });
    }
    const targetUserId = parsed.userId ?? session.user.id;
    const result = await auth.api.setUserPassword({
      body: { newPassword: parsed.newPassword, userId: targetUserId },
      headers: request.headers,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof APIError) {
      const code = typeof error.body?.code === "string" ? error.body.code : "PASSWORD_UPDATE_FAILED";
      return NextResponse.json({ code }, { status: error.statusCode });
    }
    throw error;
  } finally {
    // Keep shared MongoDB client open.
  }
}
