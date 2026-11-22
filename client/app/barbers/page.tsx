import type { Metadata } from "next";
import Link from "next/link";
import { SalonImage } from "@/components/salon-image";

export const metadata: Metadata = {
  title: "Professionals",
  description: "Meet SalonBook specialists and discover their salon services.",
};

const specialists = [
  {
    name: "Aisha Rahman",
    title: "Senior Hair Stylist",
    experience: "8 years of experience",
    bio: "Aisha loves creating dimensional color and effortless styles that feel personal and easy to wear.",
    image:
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Hair stylist Aisha Rahman",
  },
  {
    name: "Nadia Hasan",
    title: "Skin & Facial Specialist",
    experience: "6 years of experience",
    bio: "Nadia takes a thoughtful, gentle approach to skincare and restorative facial rituals.",
    image:
      "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Skincare specialist Nadia Hasan",
  },
  {
    name: "Farhan Karim",
    title: "Master Barber",
    experience: "10 years of experience",
    bio: "Farhan brings a detail-focused eye to modern cuts, classic shapes, and considered grooming.",
    image:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Barber Farhan Karim at work",
  },
];

export default function ProfessionalsPage() {
  return (
    <div className="barbers-page">
      <div className="container barbers-shell">
        <header className="barbers-heading">
          <span className="eyebrow">The people behind the ritual</span>
          <h1>Meet Your Next Specialist</h1>
          <p>
            Get to know the artists who bring care, craft, and a personal touch
            to every appointment.
          </p>
        </header>
        <div className="specialists-grid">
          {specialists.map((specialist, index) => (
            <article className="barber-card" key={specialist.name}>
              <div className="barber-card-image">
                <SalonImage
                  src={specialist.image}
                  alt={specialist.imageAlt}
                  fill
                  sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
                />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="barber-card-content">
                <div className="barber-card-title">
                  <div>
                    <h2>{specialist.name}</h2>
                    <p>{specialist.title}</p>
                  </div>
                  <span className="barber-experience">{specialist.experience}</span>
                </div>
                <p className="barber-bio">{specialist.bio}</p>
                <Link className="barber-book-link" href="/booking">
                  Book with {specialist.name.split(" ")[0]}
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
