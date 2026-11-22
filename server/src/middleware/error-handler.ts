import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { ApiError } from "../errors/api-error.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  if (error instanceof ApiError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({ error: error.issues[0]?.message ?? "Invalid request." });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    response.status(400).json({ error: "Request validation failed." });
    return;
  }

  if (isDuplicateKeyError(error)) {
    response.status(409).json({ error: "A record with that value already exists." });
    return;
  }

  if (isMalformedJsonError(error)) {
    response.status(400).json({ error: "Request body must be valid JSON." });
    return;
  }

  const errorType = error instanceof Error ? error.name : "UnknownError";
  process.stderr.write(`Unhandled API error (${errorType}).\n`);
  response.status(500).json({ error: "Internal server error." });
};

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function isMalformedJsonError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}
