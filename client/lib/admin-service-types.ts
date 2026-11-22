export const serviceCategories = ["Hair", "Nail", "Skin"] as const;

export type ServiceCategory = (typeof serviceCategories)[number];

export type AdminService = {
  id: string;
  category: ServiceCategory;
  name: string;
  slug: string;
  description: string;
  price: number;
  durationMinutes: number | null;
  imageUrl: string;
  isActive: boolean;
  createdAt: string | null;
};

export type AdminServicesPage = {
  services: AdminService[];
};

export type CreateServiceInput = {
  category: ServiceCategory;
  name: string;
  slug: string;
  description: string;
  price: number;
  durationMinutes: number | null;
  imageUrl: string;
  isActive: boolean;
};

export type UpdateServiceInput = Partial<
  Omit<CreateServiceInput, "category"> & { category?: ServiceCategory }
>;

export type ServiceResult = {
  id: string;
  category: ServiceCategory;
  name: string;
  slug: string;
  description: string;
  price: number;
  durationMinutes: number | null;
  imageUrl: string;
  isActive: boolean;
};

export type DeleteServiceResult = {
  id: string;
};

export function isAdminService(value: unknown): value is AdminService {
  if (
    !(
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    )
  ) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    (record.category === "Hair" ||
      record.category === "Nail" ||
      record.category === "Skin") &&
    typeof record.name === "string" &&
    typeof record.slug === "string" &&
    typeof record.description === "string" &&
    typeof record.price === "number" &&
    (record.durationMinutes === null ||
      typeof record.durationMinutes === "number") &&
    typeof record.imageUrl === "string" &&
    typeof record.isActive === "boolean"
  );
}

export function isAdminServicesPage(
  value: unknown,
): value is AdminServicesPage {
  if (
    !(
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    )
  ) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    Array.isArray(record.services) &&
    record.services.every(isAdminService)
  );
}

export function isServiceResult(
  value: unknown,
): value is ServiceResult {
  if (
    !(
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    )
  ) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    (record.category === "Hair" ||
      record.category === "Nail" ||
      record.category === "Skin") &&
    typeof record.name === "string" &&
    typeof record.slug === "string" &&
    typeof record.description === "string" &&
    typeof record.price === "number" &&
    (record.durationMinutes === null ||
      typeof record.durationMinutes === "number") &&
    typeof record.imageUrl === "string" &&
    typeof record.isActive === "boolean"
  );
}

export function isDeleteServiceResult(
  value: unknown,
): value is DeleteServiceResult {
  if (
    !(
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    )
  ) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.id === "string";
}

export function isServiceCategory(value: unknown): value is ServiceCategory {
  return serviceCategories.some(
    (category) => category === value,
  );
}
