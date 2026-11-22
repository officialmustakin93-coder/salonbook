import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { z } from "zod";
import { env } from "../config/env.js";

const assertionLifetimeSeconds = 30;
const usedAssertions = new Map<string, number>();

const commonAssertionFields = {
  iss: z.literal("salonbook-next"),
  sub: z.string().min(1).max(256),
  method: z.enum(["GET", "PATCH", "POST", "DELETE"]),
  target: z.string().min(1).max(2048),
  bodyHash: z.string().min(1).max(128),
  iat: z.number().int(),
  exp: z.number().int(),
  jti: z.string().uuid(),
};

const assertionSchema = z.discriminatedUnion("aud", [
  z
    .object({
      ...commonAssertionFields,
      aud: z.literal("salonbook-express-admin"),
      role: z.literal("admin"),
    })
    .strict(),
  z
    .object({
      ...commonAssertionFields,
      aud: z.literal("salonbook-express-customer"),
      role: z.literal("authenticated"),
      email: z.string().email().transform((value) => value.toLowerCase()),
    })
    .strict(),
]);

type AssertionAudience =
  | "salonbook-express-admin"
  | "salonbook-express-customer";

function hashBody(body: string): string {
  return createHash("sha256").update(body).digest("base64url");
}

function reject(
  response: Parameters<RequestHandler>[1],
  status: number,
  error: string,
): void {
  response.status(status).json({ error });
}

function createAssertionVerifier(
  expectedAudience: AssertionAudience,
): RequestHandler {
  return (request, response, next) => {
    const assertionKind =
      expectedAudience === "salonbook-express-admin" ? "admin" : "customer";
    const invalidAssertionMessage = `A valid ${assertionKind} assertion is required.`;
    const secret = env.adminAssertionSecret;
    if (!secret) {
      reject(response, 503, "Protected endpoints are not configured.");
      return;
    }

    const authorization = request.get("authorization") ?? "";
    const [scheme, token, ...extra] = authorization.split(" ");
    if (
      scheme !== "Bearer" ||
      !token ||
      extra.length > 0 ||
      token.length > 4096
    ) {
      reject(response, 401, invalidAssertionMessage);
      return;
    }

    const [encodedPayload, encodedSignature, ...remainingParts] =
      token.split(".");
    if (
      !encodedPayload ||
      !encodedSignature ||
      remainingParts.length > 0 ||
      !/^[A-Za-z0-9_-]+$/.test(encodedPayload) ||
      !/^[A-Za-z0-9_-]+$/.test(encodedSignature)
    ) {
      reject(response, 401, invalidAssertionMessage);
      return;
    }

    const expectedSignature = createHmac("sha256", secret)
      .update(encodedPayload)
      .digest();
    const providedSignature = Buffer.from(encodedSignature, "base64url");
    if (
      providedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(providedSignature, expectedSignature)
    ) {
      reject(response, 401, invalidAssertionMessage);
      return;
    }

    let payload: unknown;
    try {
      payload = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf8"),
      );
    } catch {
      reject(response, 401, invalidAssertionMessage);
      return;
    }

    const parsedAssertion = assertionSchema.safeParse(payload);
    if (!parsedAssertion.success) {
      reject(response, 401, invalidAssertionMessage);
      return;
    }

    const assertion = parsedAssertion.data;
    if (assertion.aud !== expectedAudience) {
      reject(response, 403, "The assertion is not valid for this endpoint.");
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    if (
      assertion.exp <= now ||
      assertion.iat > now + 5 ||
      assertion.iat < now - assertionLifetimeSeconds ||
      assertion.exp <= assertion.iat ||
      assertion.exp - assertion.iat > assertionLifetimeSeconds
    ) {
      reject(response, 401, `The ${assertionKind} assertion has expired.`);
      return;
    }

    const requestBody =
      request.body === undefined ? "" : JSON.stringify(request.body);
    if (
      assertion.method !== request.method ||
      assertion.target !== request.originalUrl ||
      assertion.bodyHash !== hashBody(requestBody)
    ) {
      reject(
        response,
        403,
        `The ${assertionKind} assertion does not match this request.`,
      );
      return;
    }

    for (const [jti, expiry] of usedAssertions) {
      if (expiry <= now) usedAssertions.delete(jti);
    }
    if (usedAssertions.has(assertion.jti)) {
      reject(
        response,
        401,
        `The ${assertionKind} assertion has already been used.`,
      );
      return;
    }
    usedAssertions.set(assertion.jti, assertion.exp);

    if (assertion.aud === "salonbook-express-customer") {
      response.locals.customerEmail = assertion.email;
    }

    next();
  };
}

export const requireAdminAssertion = createAssertionVerifier(
  "salonbook-express-admin",
);
export const requireCustomerAssertion = createAssertionVerifier(
  "salonbook-express-customer",
);
