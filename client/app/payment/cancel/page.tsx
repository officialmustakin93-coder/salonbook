import type { Metadata } from "next";
import styles from "@/components/auth.module.css";

const authClass = (name: string) => styles[name] || name;

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description: "Your SalonBook payment was cancelled.",
};

export default function PaymentCancelPage() {
  return (
    <div className={authClass("pageShell")}>
      <header className={authClass("pageHeading")}>
        <span className={authClass("eyebrow")}>Payment Cancelled</span>
        <h1>Your payment was not completed.</h1>
        <p>
          No charge was made to your card. Your appointment remains unpaid. You
          can try paying again from your account.
        </p>
      </header>
      <section className={authClass("authPanel")}>
        <div className={authClass("panelHeading")}>
          <h2>What would you like to do?</h2>
          <p>Return to your account and try the payment again.</p>
        </div>
        <p className={authClass("error")}>Payment cancelled.</p>
        <p>
          Your booking is still awaiting payment. Visit your account to pay for
          your appointment.
        </p>
      </section>
    </div>
  );
}
