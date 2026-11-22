import type { Request, Response } from "express";
import mongoose from "mongoose";

export function getHealth(_request: Request, response: Response): void {
  const connected = mongoose.connection.readyState === 1;
  response.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
}
