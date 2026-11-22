import type { Request, Response } from "express";
import mongoose, { Types } from "mongoose";
import { z } from "zod";
import Stripe from "stripe";
import { ApiError } from "../errors/api-error.js";
import { Booking, type BookingPaymentStatus } from "../models/booking.model.js";
import { Transaction } from "../models/transaction.model.js";
import { env } from "../config/env.js";

function getStripeClient(): Stripe {
  if (!env.stripeSecretKey) {
    throw new ApiError(503, "Stripe is not configured.");
  }
  return new Stripe(env.stripeSecretKey);
}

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

export async function createCheckoutSession(
  request: Request,
  response: Response,
): Promise<void> {
  if (!env.stripeSecretKey) {
    response.status(503).json({
      error: "Stripe is not configured. Contact support to enable payments.",
    });
    return;
  }

  const bookingId = bookingIdSchema.parse(request.params.id);
  const email = customerEmail(response);

  const booking = await Booking.findOne({ _id: bookingId, email })
    .populate("service", "name price")
    .lean();

  if (!booking) {
    throw new ApiError(404, "Confirmed booking not found.");
  }

  if (booking.status !== "confirmed") {
    throw new ApiError(
      400,
      "Only confirmed bookings can be paid for.",
    );
  }

  if (booking.paymentStatus === "paid") {
    throw new ApiError(400, "This booking has already been paid for.");
  }

  const service = booking.service as { _id: Types.ObjectId; name: string; price: number } | null;
  if (!service || typeof service.price !== "number") {
    throw new ApiError(400, "Service price is not available.");
  }

  const session = await getStripeClient().checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: service.name },
          unit_amount: Math.round(service.price * 100),
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${env.clientOrigin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientOrigin}/payment/cancel?session_id={CHECKOUT_SESSION_ID}`,
    metadata: {
      bookingId: booking._id.toString(),
      customerEmail: booking.email,
    },
  });

  response.status(201).json({
    data: {
      sessionId: session.id,
      url: session.url,
    },
  });
}

export async function handleStripeWebhook(
  request: Request,
  response: Response,
): Promise<void> {
  if (!env.stripeSecretKey || !env.stripeWebhookSecret) {
    response.status(503).json({
      error: "Stripe is not configured. Contact support to enable payments.",
    });
    return;
  }

  const signature = request.headers["stripe-signature"];
  if (typeof signature !== "string" || !signature) {
    response.status(400).json({ error: "Missing Stripe signature." });
    return;
  }

  const rawBody = (request as { rawBody?: Buffer }).rawBody;
  if (!rawBody) {
    response.status(400).json({ error: "Request body is unavailable." });
    return;
  }

  let event: Stripe.Event;
  try {
    event = getStripeClient().webhooks.constructEvent(
      rawBody,
      signature,
      env.stripeWebhookSecret,
    );
  } catch {
    response.status(400).json({ error: "Invalid Stripe signature." });
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;
    const stripeSessionId = session.id;

    if (!bookingId || !mongoose.isValidObjectId(bookingId)) {
      response.status(400).json({ error: "Invalid booking ID in session metadata." });
      return;
    }

    const existingTransaction = await Transaction.findOne({
      stripeSessionId,
    }).lean();

    if (existingTransaction) {
      response.status(200).json({ received: true });
      return;
    }

    const booking = await Booking.findById(bookingId).lean();
    if (!booking) {
      response.status(404).json({ error: "Booking not found." });
      return;
    }

    if (booking.paymentStatus === "paid") {
      response.status(200).json({ received: true });
      return;
    }

    const amount = Math.round((session.amount_total ?? 0) / 100);
    const currency = (session.currency ?? "usd").toLowerCase();

    const transaction = await Transaction.create({
      appointmentId: booking._id,
      customerId: booking.email,
      amount,
      currency,
      stripeSessionId,
      status: "paid",
    });

    await Booking.findByIdAndUpdate(booking._id, {
      $set: { paymentStatus: "paid" as BookingPaymentStatus },
    });

    response.status(200).json({
      received: true,
      transactionId: transaction._id.toString(),
    });
    return;
  }

  response.status(200).json({ received: true });
}
