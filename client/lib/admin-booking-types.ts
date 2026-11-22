export const adminBookingStatusFilters = [
  "all",
  "pending",
  "confirmed",
  "cancelled",
] as const;

export type AdminBookingStatusFilter =
  (typeof adminBookingStatusFilters)[number];

export type AdminBookingStatus = Exclude<
  AdminBookingStatusFilter,
  "all"
>;

export type AdminBooking = {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  salon: string | null;
  specialist: string | null;
  service: string | null;
  appointmentDate: string;
  appointmentTime: string;
  status: AdminBookingStatus;
};

export type AdminBookingsPage = {
  bookings: AdminBooking[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function isAdminBookingStatusFilter(
  value: string | undefined,
): value is AdminBookingStatusFilter {
  return adminBookingStatusFilters.some((status) => status === value);
}
