import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ApiError } from "../errors/api-error.js";
import {
  Service,
  serviceCategories,
} from "../models/service.model.js";

const serviceIdSchema = z
  .string()
  .refine(mongoose.isValidObjectId, "Invalid service ID.");

const serviceCategorySchema = z.enum(serviceCategories);

const createServiceSchema = z.object({
  category: serviceCategorySchema,
  name: z.string().trim().min(1, "Service name is required."),
  slug: z.string().trim().min(1, "Service slug is required."),
  description: z.string().trim().min(1, "Description is required."),
  price: z.coerce.number().min(0, "Price must be zero or greater."),
  durationMinutes: z
    .coerce.number()
    .min(1, "Duration must be at least 1 minute.")
    .optional(),
  imageUrl: z.string().trim().min(1, "Image URL is required."),
  isActive: z.coerce.boolean().optional(),
});

const updateServiceSchema = z.object({
  category: serviceCategorySchema.optional(),
  name: z.string().trim().min(1, "Service name is required.").optional(),
  slug: z.string().trim().min(1, "Service slug is required.").optional(),
  description: z.string().trim().min(1, "Description is required.").optional(),
  price: z.coerce.number().min(0, "Price must be zero or greater.").optional(),
  durationMinutes: z
    .coerce.number()
    .min(1, "Duration must be at least 1 minute.")
    .optional(),
  imageUrl: z.string().trim().min(1, "Image URL is required.").optional(),
  isActive: z.coerce.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided for update.",
});

export async function listAdminServices(
  request: Request,
  response: Response,
): Promise<void> {
  const services = await Service.find({})
    .sort({ category: 1, name: 1 })
    .lean();

  response.json({
    data: {
      services: services.map((service) => ({
        id: service._id.toString(),
        category: service.category,
        name: service.name,
        slug: service.slug,
        description: service.description,
        price: service.price,
        durationMinutes: service.durationMinutes ?? null,
        imageUrl: service.imageUrl,
        isActive: service.isActive,
        createdAt: service.createdAt ? new Date(service.createdAt).toISOString() : null,
      })),
    },
  });
}

export async function createAdminService(
  request: Request,
  response: Response,
): Promise<void> {
  const input = createServiceSchema.parse(request.body);

  const existingSlug = await Service.findOne({ slug: input.slug }).lean();
  if (existingSlug) {
    throw new ApiError(409, "A service with this slug already exists.");
  }

  const service = await Service.create({
    category: input.category,
    name: input.name,
    slug: input.slug.toLowerCase(),
    description: input.description,
    price: input.price,
    durationMinutes: input.durationMinutes,
    imageUrl: input.imageUrl,
    isActive: input.isActive ?? true,
  });

  response.status(201).json({
    data: {
      id: service._id.toString(),
      category: service.category,
      name: service.name,
      slug: service.slug,
      description: service.description,
      price: service.price,
      durationMinutes: service.durationMinutes ?? null,
      imageUrl: service.imageUrl,
      isActive: service.isActive,
    },
  });
}

export async function updateAdminService(
  request: Request,
  response: Response,
): Promise<void> {
  const serviceId = serviceIdSchema.parse(request.params.id);
  const input = updateServiceSchema.parse(request.body);

  const service = await Service.findById(serviceId).lean();
  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  if (input.slug && input.slug !== service.slug) {
    const existingSlug = await Service.findOne({
      slug: input.slug,
      _id: { $ne: serviceId },
    }).lean();
    if (existingSlug) {
      throw new ApiError(409, "A service with this slug already exists.");
    }
  }

  const updated = await Service.findByIdAndUpdate(
    serviceId,
    {
      $set: {
        ...(input.category !== undefined && { category: input.category }),
        ...(input.name !== undefined && { name: input.name }),
        ...(input.slug !== undefined && { slug: input.slug.toLowerCase() }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.price !== undefined && { price: input.price }),
        ...(input.durationMinutes !== undefined && {
          durationMinutes: input.durationMinutes,
        }),
        ...(input.imageUrl !== undefined && { imageUrl: input.imageUrl }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
    },
    { new: true, runValidators: true },
  ).lean();

  if (!updated) {
    throw new ApiError(404, "Service not found.");
  }

  response.json({
    data: {
      id: updated._id.toString(),
      category: updated.category,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      price: updated.price,
      durationMinutes: updated.durationMinutes ?? null,
      imageUrl: updated.imageUrl,
      isActive: updated.isActive,
    },
  });
}

export async function deleteAdminService(
  request: Request,
  response: Response,
): Promise<void> {
  const serviceId = serviceIdSchema.parse(request.params.id);

  const deleted = await Service.findByIdAndDelete(serviceId).lean();

  if (!deleted) {
    throw new ApiError(404, "Service not found.");
  }

  response.json({
    data: { id: deleted._id.toString() },
  });
}
