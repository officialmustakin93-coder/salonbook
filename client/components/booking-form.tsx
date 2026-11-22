"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  createBooking,
  getApiErrorMessage,
  getSalons,
  getServices,
  getSpecialists,
  type ApiSalon,
  type ApiService,
  type ApiSpecialist,
  type BookingResult,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type BookingConfirmation = {
  name: string;
  salon: string;
  service: string;
  specialist: string;
  date: string;
  time: string;
  booking: BookingResult;
};

const availableTimes = [
  { value: "09:00", label: "09:00 AM" },
  { value: "10:30", label: "10:30 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "13:30", label: "01:30 PM" },
  { value: "15:00", label: "03:00 PM" },
  { value: "16:30", label: "04:30 PM" },
  { value: "18:00", label: "06:00 PM" },
];

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function matchesKey(value: string, key: string): boolean {
  return value === key || normalizeKey(value) === normalizeKey(key);
}

function getLocalDateValue(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function BookingForm({
  initialSalonId,
  initialSpecialistId,
  initialServiceId,
}: {
  initialSalonId?: string;
  initialSpecialistId?: string;
  initialServiceId?: string;
}) {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const [salons, setSalons] = useState<ApiSalon[]>([]);
  const [services, setServices] = useState<ApiService[]>([]);
  const [specialists, setSpecialists] = useState<ApiSpecialist[]>([]);
  const [selectedSalonId, setSelectedSalonId] = useState("");
  const [selectedSpecialistId, setSelectedSpecialistId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [salonsLoading, setSalonsLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [specialistsLoading, setSpecialistsLoading] = useState(false);
  const [salonError, setSalonError] = useState("");
  const [serviceError, setServiceError] = useState("");
  const [specialistError, setSpecialistError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null,
  );
  const [guestEmail, setGuestEmail] = useState("");
  const initialSpecialistPending = useRef(Boolean(initialSpecialistId));

  useEffect(() => {
    const controller = new AbortController();

    getSalons(controller.signal)
      .then((data) => {
        setSalons(data);
        if (initialSalonId) {
          const initialSalon = data.find(
            (salon) =>
              matchesKey(salon._id, initialSalonId) ||
              matchesKey(salon.slug, initialSalonId) ||
              matchesKey(salon.name, initialSalonId),
          );
          if (initialSalon) {
            setSelectedSalonId(initialSalon._id);
            setSpecialistsLoading(true);
          }
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setSalonError(
            getApiErrorMessage(error, "Unable to load salons right now."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSalonsLoading(false);
      });

    return () => controller.abort();
  }, [initialSalonId]);

  useEffect(() => {
    const controller = new AbortController();

    getServices(controller.signal)
      .then((data) => {
        setServices(data);
        if (initialServiceId) {
          const initialService = data.find(
            (service) =>
              matchesKey(service._id, initialServiceId) ||
              matchesKey(service.slug, initialServiceId) ||
              matchesKey(service.name, initialServiceId),
          );
          if (initialService) setSelectedServiceId(initialService._id);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setServiceError(
            getApiErrorMessage(error, "Unable to load services right now."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setServicesLoading(false);
      });

    return () => controller.abort();
  }, [initialServiceId]);

  useEffect(() => {
    if (!selectedSalonId) return;

    const controller = new AbortController();

    getSpecialists(selectedSalonId, controller.signal)
      .then((data) => {
        setSpecialists(data);
        if (initialSpecialistPending.current && initialSpecialistId) {
          const initialSpecialist = data.find(
            (specialist) =>
              matchesKey(specialist._id, initialSpecialistId) ||
              matchesKey(specialist.name, initialSpecialistId),
          );
          if (initialSpecialist) {
            setSelectedSpecialistId(initialSpecialist._id);
          }
          initialSpecialistPending.current = false;
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setSpecialistError(
            getApiErrorMessage(
              error,
              "Unable to load specialists for this salon.",
            ),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSpecialistsLoading(false);
      });

    return () => controller.abort();
  }, [initialSpecialistId, selectedSalonId]);

  const selectedSalon = salons.find((salon) => salon._id === selectedSalonId);
  const selectedSpecialist = specialists.find(
    (specialist) => specialist._id === selectedSpecialistId,
  );
  const selectedService = services.find(
    (service) => service._id === selectedServiceId,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.reportValidity()) return;
    if (isSessionPending) {
      setSubmitError("Checking your account. Please try again in a moment.");
      return;
    }

    const values = new FormData(form);
    if (!selectedSalon || !selectedSpecialist || !selectedService) {
      setSubmitError("Choose an available salon, specialist, and service.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const booking = await createBooking({
        salonId: selectedSalon._id,
        specialistId: selectedSpecialist._id,
        serviceId: selectedService._id,
        appointmentDate: String(values.get("date")),
        appointmentTime: String(values.get("time")),
        customerName: String(values.get("customerName")),
        phone: String(values.get("phone")),
        email: session?.user.email ?? String(values.get("email")),
      });
      setConfirmation({
        name: String(values.get("customerName")),
        salon: selectedSalon.name,
        service: selectedService.name,
        specialist: selectedSpecialist.name,
        date: booking.appointmentDate,
        time: booking.appointmentTime,
        booking,
      });
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "Unable to submit your booking right now."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="booking-form-panel">
      <div className="booking-form-heading">
        <div>
          <span className="eyebrow">Reserve your visit</span>
          <h2>Appointment details</h2>
        </div>
        <span className="booking-step-count">01 — 04</span>
      </div>
      <form
        className="booking-form"
        onSubmit={handleSubmit}
        onChange={() => {
          setConfirmation(null);
          setSubmitError("");
        }}
      >
        <div className="booking-fields-grid">
          <label className="booking-field">
            <span>Choose a salon <b aria-hidden="true">*</b></span>
            <select
              name="salon"
              required
              value={selectedSalonId}
              disabled={salonsLoading || Boolean(salonError) || salons.length === 0}
              onChange={(event) => {
                setSelectedSalonId(event.target.value);
                setSelectedSpecialistId("");
                setSpecialists([]);
                setSpecialistsLoading(true);
                setSpecialistError("");
                initialSpecialistPending.current = false;
                setConfirmation(null);
              }}
            >
              <option value="" disabled>
                {salonsLoading
                  ? "Loading salons…"
                  : salonError
                    ? "Salons unavailable"
                    : salons.length === 0
                      ? "No salons available"
                      : "Select a salon"}
              </option>
              {salons.map((salon) => (
                <option key={salon._id} value={salon._id}>{salon.name}</option>
              ))}
            </select>
          </label>
          <label className="booking-field">
            <span>Choose a specialist <b aria-hidden="true">*</b></span>
            <select
              name="specialist"
              required
              value={selectedSpecialistId}
              disabled={
                !selectedSalon ||
                specialistsLoading ||
                Boolean(specialistError) ||
                specialists.length === 0
              }
              onChange={(event) => {
                setSelectedSpecialistId(event.target.value);
                setConfirmation(null);
              }}
            >
              <option value="" disabled>
                {!selectedSalon
                  ? "Select a salon first"
                  : specialistsLoading
                    ? "Loading specialists…"
                    : specialistError
                      ? "Specialists unavailable"
                      : specialists.length === 0
                        ? "No specialists available"
                        : "Select a specialist"}
              </option>
              {specialists.map((specialist) => (
                <option key={specialist._id} value={specialist._id}>
                  {specialist.name}{specialist.isOwner ? " (Salon owner)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="booking-field booking-field-full">
            <span>Choose a service <b aria-hidden="true">*</b></span>
            <select
              name="service"
              required
              value={selectedServiceId}
              disabled={servicesLoading || Boolean(serviceError) || services.length === 0}
              onChange={(event) => {
                setSelectedServiceId(event.target.value);
                setConfirmation(null);
              }}
            >
              <option value="" disabled>
                {servicesLoading
                  ? "Loading services…"
                  : serviceError
                    ? "Services unavailable"
                    : services.length === 0
                      ? "No services available"
                      : "Select a service"}
              </option>
              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <label className="booking-field">
            <span>Appointment date <b aria-hidden="true">*</b></span>
            <input
              name="date"
              type="date"
              min={getLocalDateValue()}
              required
            />
          </label>
          <label className="booking-field">
            <span>Available time <b aria-hidden="true">*</b></span>
            <select name="time" required defaultValue="">
              <option value="" disabled>Choose a time</option>
              {availableTimes.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="booking-field">
            <span>Your name <b aria-hidden="true">*</b></span>
            <input
              name="customerName"
              type="text"
              autoComplete="name"
              placeholder="Full name"
              required
            />
          </label>
          <label className="booking-field">
            <span>Phone number <b aria-hidden="true">*</b></span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+880 1XXX-XXXXXX"
              pattern={"[0-9+\\(\\)\\- ]{7,20}"}
              title="Enter a phone number using 7 to 20 digits or phone symbols."
              required
            />
          </label>
          <label className="booking-field booking-field-full">
            <span>Email address <b aria-hidden="true">*</b></span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={session?.user.email ?? guestEmail}
              readOnly={Boolean(session?.user)}
              onChange={(event) => setGuestEmail(event.currentTarget.value)}
              required
            />
          </label>
        </div>
        {salonsLoading && (
          <p className="api-feedback" role="status">Loading salons…</p>
        )}
        {!salonsLoading && !salonError && salons.length === 0 && (
          <p className="api-feedback" role="status">
            No salons are available yet. Booking will open when salon records are added.
          </p>
        )}
        {servicesLoading && (
          <p className="api-feedback" role="status">Loading services…</p>
        )}
        {!servicesLoading && !serviceError && services.length === 0 && (
          <p className="api-feedback" role="status">
            No services are available yet. Booking will open when service records are added.
          </p>
        )}
        {selectedSalonId && specialistsLoading && (
          <p className="api-feedback" role="status">Loading this salon’s specialists…</p>
        )}
        {selectedSalonId &&
          !specialistsLoading &&
          !specialistError &&
          specialists.length === 0 && (
            <p className="api-feedback" role="status">
              No specialists are available for this salon yet.
            </p>
          )}
        {salonError && (
          <p className="api-feedback api-feedback-error" role="alert">
            {salonError}
          </p>
        )}
        {serviceError && (
          <p className="api-feedback api-feedback-error" role="alert">
            {serviceError}
          </p>
        )}
        {specialistError && (
          <p className="api-feedback api-feedback-error" role="alert">
            {specialistError}
          </p>
        )}
        <p className="booking-required-note"><b>*</b> All fields are required.</p>
        <button
          className="booking-confirm-button"
          type="submit"
          disabled={
            submitting ||
            isSessionPending ||
            salonsLoading ||
            servicesLoading ||
            salons.length === 0 ||
            services.length === 0
          }
        >
          {submitting ? "Submitting…" : "Confirm Booking"}
          <span aria-hidden="true">↗</span>
        </button>
        {submitError && (
          <p className="api-feedback api-feedback-error" role="alert">
            {submitError}
          </p>
        )}
        {confirmation && (
          <div className="booking-confirmation" role="status" aria-live="polite">
            <strong>Booking request received, {confirmation.name}.</strong>
            <p>
              Your {confirmation.service} at {confirmation.salon} with{" "}
              {confirmation.specialist} has been requested for {confirmation.date} at{" "}
              {confirmation.time}.
            </p>
            <small>
              Reference: {confirmation.booking.id} · Status:{" "}
              {confirmation.booking.status}
            </small>
          </div>
        )}
      </form>
    </div>
  );
}
