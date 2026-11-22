import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import {
  deleteAdminService,
  updateAdminService,
} from "@/lib/admin-services";
import { requireAdminSession } from "@/lib/auth-authorization";
import type { UpdateServiceInput } from "@/lib/admin-service-types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) return unauthorized();
    return forbidden();
  }

  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ error: "Invalid service ID." }, { status: 400 });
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
    const result = await updateAdminService(
      authorization.session.user.id,
      id,
      body as UpdateServiceInput,
    );
    return Response.json({ data: result });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update service.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorization = await requireAdminSession(await headers());
  if (!authorization.authorized) {
    if (authorization.status === 401) return unauthorized();
    return forbidden();
  }

  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ error: "Invalid service ID." }, { status: 400 });
  }

  try {
    const result = await deleteAdminService(
      authorization.session.user.id,
      id,
    );
    return Response.json({ data: result });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete service.",
      },
      { status: 500 },
    );
  }
}
