import mongoose, { model, Schema, Types } from "mongoose";

export const bookingStatuses = ["pending", "confirmed", "cancelled"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

export interface BookingFields {
  salon: Types.ObjectId;
  specialist: Types.ObjectId;
  service: Types.ObjectId;
  appointmentDate: string;
  appointmentTime: string;
  customerName: string;
  phone: string;
  email: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
}

export const bookingPaymentStatuses = ["unpaid", "paid"] as const;
export type BookingPaymentStatus = (typeof bookingPaymentStatuses)[number];

const bookingSchema = new Schema<BookingFields>(
  {
    salon: { type: Schema.Types.ObjectId, ref: "Salon", required: true },
    specialist: { type: Schema.Types.ObjectId, ref: "Specialist", required: true },
    service: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    appointmentDate: { type: String, required: true },
    appointmentTime: { type: String, required: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    status: { type: String, enum: bookingStatuses, default: "pending" },
    paymentStatus: {
      type: String,
      enum: bookingPaymentStatuses,
      default: "unpaid",
    },
  },
  { timestamps: true },
);

export const Booking =
  mongoose.models.Booking ?? model<BookingFields>("Booking", bookingSchema);
