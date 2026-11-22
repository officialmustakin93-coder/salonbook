import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ApiError } from "../errors/api-error.js";
import { Booking } from "../models/booking.model.js";
import { Salon } from "../models/salon.model.js";
import { Service } from "../models/service.model.js";
import { Specialist } from "../models/specialist.model.js";

const objectId = z.string().refine(mongoose.isValidObjectId, "Invalid ID.");
const appointmentDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid appointment date.")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.valueOf()) &&
      parsed.toISOString().slice(0, 10) === value &&
      parsed.valueOf() >= new Date().setUTCHours(0, 0, 0, 0)
    );
  }, "Appointment date must be today or later.");
const appointmentTime = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid appointment time.");

const createBookingSchema = z.object({
  salonId: objectId,
  specialistId: objectId,
  serviceId: objectId,
  appointmentDate,
  appointmentTime,
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().email().max(254),
});

export async function createBooking(
  request: Request,
  response: Response,
): Promise<void> {
  const input = createBookingSchema.parse(request.body);
  const [salon, specialist, service] = await Promise.all([
    Salon.findOne({ _id: input.salonId, isActive: true }).select("_id"),
    Specialist.findOne({
      _id: input.specialistId,
      salon: input.salonId,
      isActive: true,
    }).select("_id"),
    Service.findOne({ _id: input.serviceId, isActive: true }).select("_id"),
  ]);

  if (!salon || !specialist || !service) {
    throw new ApiError(400, "Select an active salon, specialist, and service.");
  }

  const booking = await Booking.create({
    salon: salon._id,
    specialist: specialist._id,
    service: service._id,
    appointmentDate: input.appointmentDate,
    appointmentTime: input.appointmentTime,
    customerName: input.customerName,
    phone: input.phone,
    email: input.email,
  });

  response.status(201).json({
    data: {
      id: booking.id,
      status: booking.status,
      appointmentDate: booking.appointmentDate,
      appointmentTime: booking.appointmentTime,
    },
  });
}
