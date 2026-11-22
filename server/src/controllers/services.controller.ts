import type { Request, Response } from "express";
import { ApiError } from "../errors/api-error.js";
import {
  Service,
  serviceCategories,
  type ServiceCategory,
} from "../models/service.model.js";

export async function listServices(
  request: Request,
  response: Response,
): Promise<void> {
  const category = request.query.category;
  if (
    typeof category === "string" &&
    !serviceCategories.includes(category as ServiceCategory)
  ) {
    throw new ApiError(400, "Invalid service category.");
  }

  const filter: { isActive: boolean; category?: string } = { isActive: true };
  if (typeof category === "string") {
    filter.category = category;
  }

  const services = await Service.find(filter).sort({ category: 1, name: 1 }).lean();
  response.json({ data: services });
}

export async function getService(
  request: Request<{ id: string }>,
  response: Response,
): Promise<void> {
  const service = await Service.findOne({
    _id: request.params.id,
    isActive: true,
  }).lean();

  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  response.json({ data: service });
}
