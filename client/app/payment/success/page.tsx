import type { Metadata } from "next";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

export const metadata: Metadata = {
  title: "Payment Successful",
  description: "Your SalonBook payment was successful.",
};

export default function PaymentSuccessPage() {
  return (
    <div className={authClass("pageShell")}>
      <header className={authClass("pageHeading")}>
        <span className={authClass("eyebrow")}>Payment Successful</span>
        <h1>Thank you for your payment.</h1>
        <p>
          Your appointment has been paid for. Your booking status will be
          updated shortly. You can view your appointments in your account.
        </p>
      </header>
      <section className={authClass("authPanel")}>
        <div className={authClass("panelHeading")}>
          <h2>What happens next?</h2>
          <p>Your payment has been received and is being processed.</p>
        </div>
        <p className={authClass("status")}>Payment successful.</p>
        <p>
          Please return to your account to view your upcoming appointments.
        </p>
      </section>
    </div>
  );
}
