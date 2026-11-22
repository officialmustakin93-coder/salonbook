import mongoose, { model, Schema, Types } from "mongoose";

export const transactionStatuses = ["paid", "failed"] as const;
export type TransactionStatus = (typeof transactionStatuses)[number];

export interface TransactionFields {
  appointmentId: Types.ObjectId;
  customerId: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: TransactionStatus;
}

const transactionSchema = new Schema<TransactionFields>(
  {
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    customerId: { type: String, required: true, trim: true, lowercase: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "usd", lowercase: true },
    stripeSessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: transactionStatuses,
      required: true,
    },
  },
  { timestamps: true },
);

export const Transaction =
  mongoose.models.Transaction ??
  model<TransactionFields>("Transaction", transactionSchema);
