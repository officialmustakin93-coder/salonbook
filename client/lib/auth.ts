import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin, createAccessControl } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { Resend } from "resend";
import nodemailer from "nodemailer";
import { shouldBeInitialAdmin } from "@/lib/auth-policy";

const secret = process.env.BETTER_AUTH_SECRET;
const baseURL = process.env.BETTER_AUTH_URL;
const mongoUri = process.env.MONGODB_URI;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM;
const emailProvider = process.env.EMAIL_PROVIDER ?? "resend";
const smtpUser = process.env.SMTP_USER;
const smtpAppPassword = process.env.SMTP_APP_PASSWORD;

if (
  !secret ||
  !baseURL ||
  !mongoUri ||
  !googleClientId ||
  !googleClientSecret
) {
  throw new Error(
    "BETTER_AUTH_SECRET, BETTER_AUTH_URL, MONGODB_URI, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET must be configured.",
  );
}

if (emailProvider === "resend" && !resendApiKey) {
  throw new Error("RESEND_API_KEY must be configured when EMAIL_PROVIDER=resend.");
}

const resend =
  emailProvider === "resend" ? new Resend(resendApiKey ?? undefined) : null;

let smtpTransporter: nodemailer.Transporter | null = null;
if (emailProvider === "gmail") {
  if (!smtpUser || !smtpAppPassword) {
    throw new Error(
      "SMTP_USER and SMTP_APP_PASSWORD must be configured when EMAIL_PROVIDER=gmail.",
    );
  }
  if (!emailFrom) {
    throw new Error("EMAIL_FROM must be configured when EMAIL_PROVIDER=gmail.");
  }
  smtpTransporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: smtpUser,
      pass: smtpAppPassword,
    },
  });
}

if (emailProvider !== "resend" && emailProvider !== "gmail") {
  throw new Error(
    'EMAIL_PROVIDER must be either "resend" or "gmail".',
  );
}

const roleAccessControl = createAccessControl({
  user: ["set-role", "set-password"],
} as const);
const roles = {
  admin: roleAccessControl.newRole({ user: ["set-password"] }),
  customer: roleAccessControl.newRole({ user: [] }),
};

let clientPromise: Promise<MongoClient> | null = null;

function getMongoClient(): Promise<MongoClient> {
  if (!clientPromise) {
    const client = new MongoClient(mongoUri!);
    clientPromise = client.connect().then(() => client);
  }
  return clientPromise;
}

export async function createAuth() {
  const mongoClient = await getMongoClient();
  const auth = betterAuth({
    database: mongodbAdapter(mongoClient.db()),
    secret,
    baseURL,
    emailAndPassword: {
      enabled: true,
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        if (!emailFrom) {
          throw new Error("EMAIL_FROM must be configured for email verification.");
        }

        if (emailProvider === "gmail") {
          if (!smtpTransporter) {
            throw new Error("SMTP transporter is not initialized.");
          }
          await smtpTransporter.sendMail({
            from: emailFrom,
            to: user.email,
            subject: "Verify your SalonBook email address",
            html: `
              <!DOCTYPE html>
              <html>
                <body style="font-family: system-ui, sans-serif; line-height: 1.6; color: #1d211e;">
                  <h2 style="color: #203b33;">Verify your email address</h2>
                  <p>Thank you for creating a SalonBook account. Please verify your email address to access your bookings and appointment management.</p>
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 24px 0;">
                    <tr>
                      <td align="center">
                        <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #203b33; color: #ffffff; text-decoration: none; border-radius: 4px; font-weight: 600;">Verify Email Address</a>
                      </td>
                    </tr>
                  </table>
                  <p style="font-size: 12px; color: #5b625e;">If you didn't create this account, you can safely ignore this email.</p>
                </body>
              </html>
            `,
          });
          return;
        }

        if (!resend) {
          throw new Error("Resend client is not initialized.");
        }

        const result = await resend.emails.send({
          from: emailFrom,
          to: [user.email],
          subject: "Verify your SalonBook email address",
          html: `
            <!DOCTYPE html>
            <html>
              <body style="font-family: system-ui, sans-serif; line-height: 1.6; color: #1d211e;">
                <h2 style="color: #203b33;">Verify your email address</h2>
                <p>Thank you for creating a SalonBook account. Please verify your email address to access your bookings and appointment management.</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 24px 0;">
                  <tr>
                    <td align="center">
                      <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #203b33; color: #ffffff; text-decoration: none; border-radius: 4px; font-weight: 600;">Verify Email Address</a>
                    </td>
                  </tr>
                </table>
                <p style="font-size: 12px; color: #5b625e;">If you didn't create this account, you can safely ignore this email.</p>
              </body>
            </html>
          `,
        });
        if (result.error) {
          throw new Error(`Resend email failed: ${result.error.message}`);
        }
      },
    },
    plugins: [
      admin({
        defaultRole: "customer",
        adminRoles: ["admin"],
        ac: roleAccessControl,
        roles,
      }),
    ],
    databaseHooks: {
      session: {
        create: {
          before: async (session, endpointContext) => {
            const internalAdapter = endpointContext?.context.internalAdapter;
            if (!internalAdapter) {
              throw new Error("Unable to enforce SalonBook roles without an auth context.");
            }

            const user = await internalAdapter.findUserById(session.userId);
            if (!user) {
              throw new Error("Unable to apply SalonBook roles to a missing user.");
            }

            const role =
              shouldBeInitialAdmin(user.email, user.emailVerified)
                ? "admin"
                : "customer";
            const currentRole =
              "role" in user && typeof user.role === "string"
                ? user.role
                : undefined;

            if (currentRole !== role) {
              await internalAdapter.updateUser(user.id, { role });
            }
          },
        },
      },
    },
    socialProviders: {
      google: {
        clientId: googleClientId!,
        clientSecret: googleClientSecret!,
        mapProfileToUser: (profile) => ({
          email: profile.email?.toLowerCase(),
        }),
      },
    },
  });

  return { auth, mongoClient };
}
