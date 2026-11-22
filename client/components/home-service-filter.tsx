"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SalonImage } from "@/components/salon-image";
import {
  serviceCatalog,
  serviceCategories,
  type ServiceCategoryId,
} from "@/lib/service-catalog";
import {
  formatServicePrice,
  getApiErrorMessage,
  getServices,
  type ApiService,
} from "@/lib/api";

type ServiceCardData = {
  id: string;
  category: ServiceCategoryId;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  imageAlt: string;
  slug: string;
};

const apiCategoryIds: Record<ApiService["category"], ServiceCategoryId> = {
  Hair: "hair",
  Nail: "nail",
  Skin: "skin",
};

const fallbackServices: ServiceCardData[] = serviceCatalog.map((service) => ({
  ...service,
  imageUrl: service.image,
  slug: service.id,
}));

export default function HomeServiceFilter() {
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategoryId>("hair");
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

  const cardServices: ServiceCardData[] = services.length > 0
    ? services.map((service) => ({
        id: service._id,
        category: apiCategoryIds[service.category],
        name: service.name,
        description: service.description,
        price: formatServicePrice(service.price),
        imageUrl: service.imageUrl,
        imageAlt: service.name,
        slug: service.slug,
      }))
    : fallbackServices;

  const visibleServices = cardServices
    .filter((service) => service.category.toLowerCase() === activeCategory)
    .slice(0, 5);

  return (
    <>
      <div
        className="service-category-filters"
        role="group"
        aria-label="Filter services by category"
      >
        {serviceCategories.map((category) => (
          <button
            aria-pressed={activeCategory === category.id}
            className={`service-category-filter${activeCategory === category.id ? " is-active" : ""}`}
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            type="button"
          >
            {category.name}
          </button>
        ))}
      </div>
      <div className="services-grid" key={activeCategory}>
        {loading && (
          <p className="api-feedback" role="status">Loading services…</p>
        )}
        {!loading && errorMessage && (
          <p className="api-feedback api-feedback-error" role="alert">
            {errorMessage}
          </p>
        )}
        {!loading && !errorMessage && visibleServices.length === 0 && (
          <p className="api-feedback" role="status">
            No {activeCategory} services are available yet.
          </p>
        )}
        {!loading && !errorMessage && visibleServices.map((service, index) => (
          <article className="service-card" key={service.id}>
            <div className="service-card-image">
              <SalonImage
                src={service.imageUrl}
                alt={service.imageAlt}
                fill
                sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
              />
              <span className="service-card-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="service-card-content">
              <div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
              <div className="service-card-bottom">
                <div className="service-price">
                  <span>Starting at</span>
                  <strong>{service.price}</strong>
                </div>
                <Link
                  className="service-book-button"
                  href={`/booking?service=${encodeURIComponent(service.slug)}`}
                >
                  Book Now <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
