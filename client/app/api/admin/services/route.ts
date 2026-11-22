import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import {
  createAdminService,
  getAdminServices,
} from "@/lib/admin-services";
import { requireAdminSession } from "@/lib/auth-authorization";
import type { CreateServiceInput } from "@/lib/admin-service-types";

export async function GET() {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) return unauthorized();
    return forbidden();
  }

  try {
    const result = await getAdminServices(authorization.session.user.id);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to load services." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) return unauthorized();
    return forbidden();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  try {
    const result = await createAdminService(
      authorization.session.user.id,
      body as CreateServiceInput,
    );
    return Response.json({ data: result }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to create service." },
      { status: 500 },
    );
  }
}
