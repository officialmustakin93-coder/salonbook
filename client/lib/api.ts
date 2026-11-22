export type ApiSalon = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  imageUrl: string;
};

export type ApiSpecialist = {
  _id: string;
  salon: string;
  name: string;
  title: string;
  experienceYears?: number;
  bio?: string;
  imageUrl: string;
  specialties: string[];
  isOwner: boolean;
};

export type ApiService = {
  _id: string;
  category: "Hair" | "Nail" | "Skin";
  name: string;
  slug: string;
  description: string;
  price: number;
  durationMinutes?: number;
  imageUrl: string;
};

export type CreateBookingInput = {
  salonId: string;
  specialistId: string;
  serviceId: string;
  appointmentDate: string;
  appointmentTime: string;
  customerName: string;
  phone: string;
  email: string;
};

export type BookingResult = {
  id: string;
  status: string;
  appointmentDate: string;
  appointmentTime: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new ApiError("The SalonBook API URL is not configured.");
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Unable to reach the SalonBook API. Check that the backend is running.",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("The API returned an unreadable response.", response.status);
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "The API request failed. Please try again.";
    throw new ApiError(message, response.status);
  }

  if (!isRecord(payload) || !("data" in payload)) {
    throw new ApiError("The API response did not contain data.", response.status);
  }

  return payload.data as T;
}

async function requestList<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const data = await request<unknown>(path, { signal });
  if (!Array.isArray(data)) {
    throw new ApiError("The API returned an invalid list.");
  }
  return data as T[];
}

export function getSalons(signal?: AbortSignal): Promise<ApiSalon[]> {
  return requestList<ApiSalon>("/api/salons", signal);
}

export function getSpecialists(
  salonId: string,
  signal?: AbortSignal,
): Promise<ApiSpecialist[]> {
  const query = new URLSearchParams({ salonId });
  return requestList<ApiSpecialist>(
    `/api/specialists?${query.toString()}`,
    signal,
  );
}

export function getServices(signal?: AbortSignal): Promise<ApiService[]> {
  return requestList<ApiService>("/api/services", signal);
}

export function createBooking(
  input: CreateBookingInput,
): Promise<BookingResult> {
  return request<BookingResult>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function formatServicePrice(price: number): string {
  return `৳ ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(price)}`;
}
