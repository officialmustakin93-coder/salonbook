import Link from "next/link";
import { Icon } from "@/components/icon";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link className="brand footer-brand" href="/" aria-label="SalonBook home">
            <span className="brand-mark" aria-hidden="true">S</span>
            <span>SalonBook</span>
          </Link>
          <p>Thoughtful beauty, exceptional artists, and appointments made simple.</p>
        </div>
        <nav className="footer-navigation" aria-label="Footer navigation">
          <h2 className="footer-title">Explore</h2>
          <Link href="/">Home</Link>
          <Link href="/services">Services</Link>
          <Link href="/barbers">Professionals</Link>
          <Link href="/booking">Book an appointment</Link>
          <Link href="/account">My appointments</Link>
        </nav>
        <div className="footer-contact">
          <h2 className="footer-title">Get in touch</h2>
          <a href="mailto:hello@salonbook.com">
            <Icon name="mail" size={17} />
            hello@salonbook.com
          </a>
          <p>
            <Icon name="map-pin" size={17} />
            Dhaka, Bangladesh
          </p>
          <Link className="footer-contact-cta" href="/booking">
            Find your next appointment <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SalonBook</span>
        <span>Made for your moment of self-care.</span>
      </div>
    </footer>
  );
}
