import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ApiError } from "../errors/api-error.js";
import { Booking, type BookingStatus } from "../models/booking.model.js";

const bookingStatuses = ["pending", "confirmed", "cancelled"] as const;
const listBookingsSchema = z.object({
  status: z.enum(["all", ...bookingStatuses]).default("all"),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
const bookingIdSchema = z
  .string()
  .refine(mongoose.isValidObjectId, "Invalid booking ID.");
const updateStatusSchema = z.object({
  status: z.enum(["confirmed", "cancelled"]),
});

function relatedName(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("name" in value)) {
    return null;
  }
  return typeof value.name === "string" ? value.name : null;
}

export async function listAdminBookings(
  request: Request,
  response: Response,
): Promise<void> {
  const { status, page, pageSize } = listBookingsSchema.parse(request.query);
  const filter = status === "all" ? {} : { status: status as BookingStatus };
  const skip = (page - 1) * pageSize;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .sort({ appointmentDate: 1, appointmentTime: 1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("salon", "name")
      .populate("specialist", "name")
      .populate("service", "name")
      .lean(),
    Booking.countDocuments(filter),
  ]);

  response.json({
    data: {
      bookings: bookings.map((booking) => ({
        id: booking._id.toString(),
        customerName: booking.customerName,
        email: booking.email,
        phone: booking.phone,
        salon: relatedName(booking.salon),
        specialist: relatedName(booking.specialist),
        service: relatedName(booking.service),
        appointmentDate: booking.appointmentDate,
        appointmentTime: booking.appointmentTime,
        status: booking.status,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}

export async function updateAdminBookingStatus(
  request: Request,
  response: Response,
): Promise<void> {
  const bookingId = bookingIdSchema.parse(request.params.id);
  const { status } = updateStatusSchema.parse(request.body);
  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { $set: { status } },
    { new: true, runValidators: true },
  ).select("_id status");

  if (!booking) {
    throw new ApiError(404, "Booking not found.");
  }

  response.json({
    data: {
      id: booking.id,
      status,
    },
  });
}
