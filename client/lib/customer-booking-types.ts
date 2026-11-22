export type CustomerBookingStatus = "pending" | "confirmed" | "cancelled";
export type CustomerPaymentStatus = "unpaid" | "paid";

export type CustomerBooking = {
  id: string;
  customerName: string;
  salon: string | null;
  specialist: string | null;
  service: string | null;
  appointmentDate: string;
  appointmentTime: string;
  status: CustomerBookingStatus;
  paymentStatus: CustomerPaymentStatus;
};

export type CustomerBookings = {
  bookings: CustomerBooking[];
};
