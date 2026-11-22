import { requireAdminSession } from "@/lib/auth-authorization";

export async function GET(request: Request) {
  const authorization = await requireAdminSession(request.headers);
  if (!authorization.authorized && authorization.status === 401) {
    return Response.json(
      { isAdmin: false },
      {
        status: authorization.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return Response.json(
    { isAdmin: authorization.authorized },
    { headers: { "Cache-Control": "no-store" } },
  );
}
