import type { Metadata } from "next";
import BookingForm from "@/components/booking-form";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Choose a salon service, specialist and time for your visit.",
};

type BookingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const {
    salon: requestedSalon,
    specialist: requestedSpecialist,
    service: requestedService,
  } = await searchParams;

  return (
    <div className="booking-page">
      <div className="container booking-shell">
        <header className="booking-heading">
          <span className="eyebrow">A moment for you</span>
          <h1>Let’s make it yours.</h1>
          <p>Choose your service, your specialist, and a time that feels right.</p>
        </header>
        <div className="booking-layout">
          <BookingForm
            initialSalonId={
              typeof requestedSalon === "string" ? requestedSalon : undefined
            }
            initialSpecialistId={
              typeof requestedSpecialist === "string"
                ? requestedSpecialist
                : undefined
            }
            initialServiceId={
              typeof requestedService === "string"
                ? requestedService
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
