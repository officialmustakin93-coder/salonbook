import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import ServicesCatalog from "@/components/services-catalog";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore SalonBook hair, grooming and skincare services and book your next visit.",
};

export default function ServicesPage() {
  return (
    <div className="services-page">
      <header className="services-intro">
        <div className="container services-intro-inner">
          <div className="services-heading">
            <span className="eyebrow">The SalonBook edit</span>
            <h1>Find your feel-good ritual.</h1>
            <p>
              From a fresh cut to a moment of calm, discover thoughtful
              treatments from talented local professionals.
            </p>
          </div>
          <div className="services-intro-note">
            <Icon name="sparkles" size={25} />
            <div>
              <strong>A little time, just for you.</strong>
              <span>Choose a service and make it yours.</span>
            </div>
          </div>
        </div>
      </header>

      <section
        className="container services-catalog"
        aria-label="Salon and beauty services"
      >
        <div className="services-catalog-heading">
          <h2>Our services</h2>
          <p>Thoughtful treatments for the moments that matter.</p>
        </div>
        <ServicesCatalog />
        <p className="services-price-note">
          Prices shown are guide prices and may vary by salon and professional.
        </p>
      </section>
    </div>
  );
}
