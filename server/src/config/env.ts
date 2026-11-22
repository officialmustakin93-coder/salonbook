import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT ?? 4000);
const mongoUri = process.env.MONGODB_URI;
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";
const adminAssertionSecret = process.env.SALONBOOK_ADMIN_ASSERTION_SECRET;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

if (!mongoUri) {
  throw new Error("MONGODB_URI is required.");
}

if (
  adminAssertionSecret &&
  Buffer.byteLength(adminAssertionSecret, "utf8") < 32
) {
  throw new Error("SALONBOOK_ADMIN_ASSERTION_SECRET must be at least 32 bytes.");
}

export const env = {
  port,
  mongoUri,
  clientOrigin,
  adminAssertionSecret,
  stripeSecretKey,
  stripeWebhookSecret,
};
