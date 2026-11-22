import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ApiError } from "../errors/api-error.js";
import { Booking } from "../models/booking.model.js";

const bookingIdSchema = z
  .string()
  .refine(mongoose.isValidObjectId, "Invalid booking ID.");

function customerEmail(response: Response): string {
  const email: unknown = response.locals.customerEmail;
  if (typeof email !== "string" || !email) {
    throw new ApiError(401, "A verified customer assertion is required.");
  }
  return email.trim().toLowerCase();
}

function relatedName(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("name" in value)) {
    return null;
  }
  return typeof value.name === "string" ? value.name : null;
}

export async function listCustomerBookings(
  _request: Request,
  response: Response,
): Promise<void> {
  const email = customerEmail(response);
  const bookings = await Booking.find({ email })
    .sort({ appointmentDate: 1, appointmentTime: 1, createdAt: -1 })
    .populate("salon", "name")
    .populate("specialist", "name")
    .populate("service", "name")
    .lean();

  response.json({
    data: {
      bookings: bookings.map((booking) => ({
        id: booking._id.toString(),
        customerName: booking.customerName,
        salon: relatedName(booking.salon),
        specialist: relatedName(booking.specialist),
        service: relatedName(booking.service),
        appointmentDate: booking.appointmentDate,
        appointmentTime: booking.appointmentTime,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
      })),
    },
  });
}

export async function cancelCustomerBooking(
  request: Request,
  response: Response,
): Promise<void> {
  const bookingId = bookingIdSchema.parse(request.params.id);
  const email = customerEmail(response);
  const booking = await Booking.findOneAndUpdate(
    { _id: bookingId, email, status: "pending" },
    { $set: { status: "cancelled" } },
    { new: true, runValidators: true },
  ).select("_id status");

  if (!booking) {
    throw new ApiError(404, "Pending booking not found.");
  }

  response.json({
    data: {
      id: booking._id.toString(),
      status: booking.status,
    },
  });
}
