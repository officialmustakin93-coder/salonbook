import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ApiError } from "../errors/api-error.js";
import { Specialist } from "../models/specialist.model.js";

export async function listSpecialists(
  request: Request,
  response: Response,
): Promise<void> {
  const salonId = request.query.salonId;
  if (typeof salonId === "string" && !mongoose.isValidObjectId(salonId)) {
    throw new ApiError(400, "Invalid salon ID.");
  }

  const filter: { isActive: boolean; salon?: string } = { isActive: true };
  if (typeof salonId === "string") {
    filter.salon = salonId;
  }

  const specialists = await Specialist.find(filter)
    .sort({ name: 1 })
    .lean();
  response.json({ data: specialists });
}

export async function getSpecialist(
  request: Request<{ id: string }>,
  response: Response,
): Promise<void> {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new ApiError(400, "Invalid specialist ID.");
  }

  const specialist = await Specialist.findOne({
    _id: request.params.id,
    isActive: true,
  }).lean();

  if (!specialist) {
    throw new ApiError(404, "Specialist not found.");
  }

  response.json({ data: specialist });
}
