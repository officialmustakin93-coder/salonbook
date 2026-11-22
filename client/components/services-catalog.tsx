"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SalonImage } from "@/components/salon-image";
import {
  formatServicePrice,
  getApiErrorMessage,
  getServices,
  type ApiService,
} from "@/lib/api";

export default function ServicesCatalog() {
  const [services, setServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getServices(controller.signal)
      .then(setServices)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            getApiErrorMessage(error, "Unable to load services right now."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="services-grid">
      {loading && (
        <p className="api-feedback" role="status">Loading services…</p>
      )}
      {!loading && errorMessage && (
        <p className="api-feedback api-feedback-error" role="alert">
          {errorMessage}
        </p>
      )}
      {!loading && !errorMessage && services.length === 0 && (
        <p className="api-feedback" role="status">
          No services are available yet. Please check back soon.
        </p>
      )}
      {!loading &&
        !errorMessage &&
        services.map((service, index) => (
          <article className="service-card" key={service._id}>
            <div className="service-card-image">
              <SalonImage
                src={service.imageUrl}
                alt={service.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw"
              />
              <span className="service-card-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              {service.durationMinutes !== undefined && (
                <span className="service-card-duration">
                  <Icon name="clock" size={14} />
                  {service.durationMinutes} min
                </span>
              )}
            </div>
            <div className="service-card-content">
              <div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
              <div className="service-card-bottom">
                <div className="service-price">
                  <span>Starting at</span>
                  <strong>{formatServicePrice(service.price)}</strong>
                </div>
                <Link
                  className="service-book-button"
                  href={`/booking?service=${encodeURIComponent(service.slug)}`}
                >
                  Book Now
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
    </div>
  );
}
