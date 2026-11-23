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

function readNewPassword(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;

  const fields = body as Record<string, unknown>;
  if (
    Object.keys(fields).some((field) => field !== "newPassword") ||
    typeof fields.newPassword !== "string"
  ) {
    return null;
  }

  return fields.newPassword;
}

export async function POST(request: NextRequest) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ code: "INVALID_ORIGIN" }, { status: 403 });
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return NextResponse.json({ code: "INVALID_CONTENT_TYPE" }, { status: 415 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "INVALID_BODY" }, { status: 400 });
  }

  const newPassword = readNewPassword(body);
  if (newPassword === null) {
    return NextResponse.json({ code: "INVALID_BODY" }, { status: 400 });
  }

  const { auth, mongoClient } = await createAuth();
  try {
    const result = await auth.api.setPassword({
      body: { newPassword },
      headers: request.headers,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof APIError) {
      const code =
        typeof error.body?.code === "string"
          ? error.body.code
          : "PASSWORD_SETUP_FAILED";
      return NextResponse.json({ code }, { status: error.statusCode });
    }

    throw error;
  } finally {
    await mongoClient.close();
  }
}
