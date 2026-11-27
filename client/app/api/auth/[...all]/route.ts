import { toNextJsHandler } from "better-auth/next-js";
import { createAuth } from "@/lib/auth";

async function handleRequest(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  request: Request,
): Promise<Response> {
  const { auth } = await createAuth();
  try {
    const handlers = toNextJsHandler(auth);
    return await handlers[method](request);
  } finally {
    // Keep the shared MongoDB client open for reuse.
  }
}

export async function GET(request: Request) {
  return handleRequest("GET", request);
}

export async function POST(request: Request) {
  return handleRequest("POST", request);
}

export async function PATCH(request: Request) {
  return handleRequest("PATCH", request);
}

export async function PUT(request: Request) {
  return handleRequest("PUT", request);
}

export async function DELETE(request: Request) {
  return handleRequest("DELETE", request);
}
