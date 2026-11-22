"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SalonImage } from "@/components/salon-image";
import {
  getApiErrorMessage,
  getSalons,
  type ApiSalon,
} from "@/lib/api";

export default function SalonDirectory() {
  const [salons, setSalons] = useState<ApiSalon[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getSalons(controller.signal)
      .then(setSalons)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            getApiErrorMessage(error, "Unable to load salons right now."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p className="api-feedback" role="status">Loading salons…</p>;
  }

  if (errorMessage) {
    return (
      <p className="api-feedback api-feedback-error" role="alert">
        {errorMessage}
      </p>
    );
  }

  if (salons.length === 0) {
    return (
      <p className="api-feedback" role="status">
        No salons are available yet. Please check back soon.
      </p>
    );
  }

  return (
    <div className="salon-grid">
      {salons.map((salon) => (
        <Link
          className="salon-card"
          href={`/booking?salon=${encodeURIComponent(salon.slug)}`}
          key={salon._id}
        >
          <div className="salon-image">
            <SalonImage
              src={salon.imageUrl}
              alt={`${salon.name} salon`}
              fill
              sizes="(max-width: 700px) 100vw, 33vw"
            />
          </div>
          <div className="salon-card-copy">
            <span>{salon.address}</span>
            <h3>{salon.name}</h3>
            <p>{salon.description}</p>
            <b>Book Now <span aria-hidden="true">↗</span></b>
          </div>
        </Link>
      ))}
    </div>
  );
}
