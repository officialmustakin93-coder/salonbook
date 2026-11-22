import Link from "next/link";
import { Icon } from "@/components/icon";
import { SalonImage } from "@/components/salon-image";
import HomeServiceFilter from "@/components/home-service-filter";
import SalonDirectory from "@/components/salon-directory";
import { featuredSpecialists } from "@/lib/specialists";

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85",
    alt: "Warm, elegant salon interior",
  },
  {
    src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85",
    alt: "Stylist creating a finished look",
  },
  {
    src: "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=85",
    alt: "Thoughtfully designed beauty studio",
  },
  {
    src: "https://images.unsplash.com/photo-1633681926022-84c23e8cb3fd?auto=format&fit=crop&w=900&q=85",
    alt: "A salon professional at work",
  },
];

const questions = [
  {
    question: "How do I book an appointment?",
    answer:
      "Choose a service or professional and continue to the booking page. Appointment availability will appear as the booking experience is connected to salon schedules.",
  },
  {
    question: "Can I choose a specific professional?",
    answer:
      "Yes. Visit the Professionals page to explore specialists, then continue to booking to select your preferred service and time.",
  },
  {
    question: "Where can I see my appointments?",
    answer:
      "The Appointments page is the place to manage upcoming visits and your profile once customer accounts are available.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <SalonImage
          className="hero-image"
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1800&q=88"
          alt="Elegant modern salon interior"
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-overlay" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker">The art of looking your finest</span>
            <h1>Beauty, refined by you.</h1>
            <p>
              Discover exceptional artists, curated treatments, and a
              beautifully effortless way to book your next appointment.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/booking">
                Reserve an appointment
                <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-secondary" href="/services">
                Explore services
              </Link>
            </div>
          </div>
          <div className="hero-detail" aria-label="Signature services">
            <span className="hero-detail-number">01</span>
            <div>
              <span>Signature experience</span>
              <strong>Cut · Color · Care</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="SalonBook highlights">
        <div className="container trust-grid">
          <div>
            <Icon name="shield" size={25} />
            <span><strong>Thoughtfully chosen</strong><small>Independent salons and studios</small></span>
          </div>
          <div>
            <Icon name="heart" size={25} />
            <span><strong>Made for you</strong><small>Find a service that fits your day</small></span>
          </div>
          <div>
            <Icon name="calendar" size={25} />
            <span><strong>Simply booked</strong><small>Your next appointment starts here</small></span>
          </div>
        </div>
      </section>

      <section className="section service-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">03 / Our specialties</span>
              <h2>Care for every expression</h2>
            </div>
            <Link className="text-link" href="/services">
              View all services <span aria-hidden="true">→</span>
            </Link>
          </div>
          <HomeServiceFilter />
        </div>
      </section>

      <section className="experience-section">
        <div className="container experience-grid">
          <div className="experience-image">
            <SalonImage
              src="https://images.unsplash.com/photo-1633681926022-84c23e8cb3fd?auto=format&fit=crop&w=1100&q=88"
              alt="Stylist preparing a salon guest"
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
            />
          </div>
          <div className="experience-copy">
            <span className="eyebrow">04 / The SalonBook experience</span>
            <h2>Unhurried beauty.<br />Expertly delivered.</h2>
            <p>
              We bring considered spaces and talented professionals together,
              making it simple to find an appointment that feels entirely yours.
            </p>
            <Link className="button button-dark" href="/barbers">
              Meet the professionals
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section salons-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">05 / A place for your next ritual</span>
              <h2>Spaces worth discovering</h2>
            </div>
            <span className="section-note">A considered edit of local studios</span>
          </div>
          <SalonDirectory />
        </div>
      </section>

      <section className="section specialists-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">06 / In good hands</span>
              <h2>Meet the artists</h2>
            </div>
            <Link className="text-link" href="/barbers">
              Explore professionals <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="specialist-grid">
            {featuredSpecialists.map((specialist) => (
              <article className="specialist-card" key={specialist.id}>
                <div className="specialist-image">
                  <SalonImage src={specialist.image} alt={specialist.name} fill sizes="(max-width: 700px) 100vw, 33vw" />
                </div>
                <div>
                  <h3>{specialist.name}</h3>
                  <p>{specialist.specialty}</p>
                </div>
                <Link
                  className="specialist-book-link"
                  href={`/booking?salon=${encodeURIComponent(specialist.salonId)}&specialist=${encodeURIComponent(specialist.id)}`}
                >
                  Book Now <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="steps-section">
        <div className="container">
          <div className="steps-heading">
            <span className="eyebrow">07 / Your appointment, made easy</span>
            <h2>Three little steps<br />to feeling lovely.</h2>
          </div>
          <div className="steps-grid">
            {[
              { number: "01", title: "Choose your ritual", description: "Explore services and find the treatment that feels right.", icon: "sparkles" as const },
              { number: "02", title: "Find your artist", description: "Browse professionals and discover a space you love.", icon: "user" as const },
              { number: "03", title: "Make it yours", description: "Continue to booking and choose a time that suits you.", icon: "calendar" as const },
            ].map(({ number, title, description, icon }) => (
              <div className="step-card" key={number}>
                <div className="step-card-top">
                  <span>{number}</span>
                  <Icon name={icon} size={26} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
          <Link className="button button-light" href="/booking">
            Start your booking <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="benefits-section">
        <div className="container benefits-grid">
          <div className="benefits-intro">
            <span className="eyebrow">08 / A little more considered</span>
            <h2>Your time should feel like yours.</h2>
            <p>
              From finding the right specialist to planning a moment for
              yourself, SalonBook keeps the experience thoughtful and simple.
            </p>
          </div>
          <div className="benefit-list">
            {[
              { number: "01", title: "Discover with confidence", description: "Explore salon services and specialist profiles in one place.", icon: "shield" as const },
              { number: "02", title: "Choose what suits you", description: "Compare options and find a service for your own routine.", icon: "heart" as const },
              { number: "03", title: "Keep plans close", description: "Your account is designed to make appointment details easy to find.", icon: "clock" as const },
            ].map(({ number, title, description, icon }) => (
              <div className="benefit-item" key={number}>
                <span>{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
                <Icon name={icon} size={23} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="container testimonial-inner">
          <span className="eyebrow">09 / A note from the salon chair</span>
          <div className="testimonial-stars" aria-hidden="true">
            {[0, 1, 2].map((star) => <Icon key={star} name="sparkles" size={18} />)}
          </div>
          <blockquote>
            “A ritual should feel like a moment of calm. Find a place to slow
            down, reconnect with yourself, and leave feeling renewed.”
          </blockquote>
          <div className="testimonial-author">
            <span className="testimonial-mark"><Icon name="flower" size={24} /></span>
            <p><strong>A little love for the salon ritual</strong><span>The SalonBook point of view</span></p>
          </div>
        </div>
      </section>

      <section className="section gallery-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">10 / The finer details</span>
              <h2>A glimpse of the good things</h2>
            </div>
            <Link className="text-link" href="/services">
              Find your experience <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="gallery-grid">
            {galleryImages.map((image, index) => (
              <div className={`gallery-image gallery-image-${index + 1}`} key={image.src}>
                <SalonImage src={image.src} alt={image.alt} fill sizes="(max-width: 700px) 50vw, 25vw" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="curated-section">
        <div className="container curated-grid">
          <div className="curated-copy">
            <span className="eyebrow">11 / The SalonBook edit</span>
            <h2>Make room for a little you-time.</h2>
            <p>
              A fresh cut, a quiet facial, or simply a moment to reset. Find
              the little ritual that makes your day feel different.
            </p>
            <Link className="button button-primary" href="/services">
              Browse the edit <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="curated-image">
            <SalonImage
              src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=88"
              alt="Relaxing facial treatment in a softly lit studio"
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
            />
            <span>Little rituals. Lovely results.</span>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="container faq-grid">
          <div className="faq-intro">
            <span className="eyebrow">12 / Good to know</span>
            <h2>Questions, answered.</h2>
            <p>Everything you need to get started with SalonBook.</p>
            <div className="faq-image">
              <SalonImage
                src="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=900&q=85"
                alt="Salon stylist at work"
                fill
                sizes="(max-width: 900px) 100vw, 35vw"
              />
              <span><Icon name="sparkles" size={18} /> Your next favorite ritual</span>
            </div>
            <Link className="text-link" href="/booking">
              Ready to book? <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="faq-list">
            {questions.map((item) => (
              <details key={item.question}>
                <summary>{item.question}<span aria-hidden="true">+</span></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="final-cta">
        <SalonImage
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1800&q=85"
          alt=""
          fill
          sizes="100vw"
        />
        <div className="final-cta-overlay" />
        <div className="container final-cta-copy">
          <span className="eyebrow">13 / Your next lovely moment</span>
          <h2>Make a little time<br />for yourself.</h2>
          <p>Your next favorite salon is just around the corner.</p>
          <Link className="button button-light" href="/booking">
            Book your appointment <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
