import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ApiError } from "../errors/api-error.js";
import { Salon } from "../models/salon.model.js";

export async function listSalons(
  _request: Request,
  response: Response,
): Promise<void> {
  const salons = await Salon.find({ isActive: true }).sort({ name: 1 }).lean();
  response.json({ data: salons });
}

export async function getSalon(
  request: Request<{ id: string }>,
  response: Response,
): Promise<void> {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new ApiError(400, "Invalid salon ID.");
  }

  const salon = await Salon.findOne({
    _id: request.params.id,
    isActive: true,
  }).lean();

  if (!salon) {
    throw new ApiError(404, "Salon not found.");
  }

  response.json({ data: salon });
}
