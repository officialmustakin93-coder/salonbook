import { Router } from "express";
import {
  createBooking,
} from "../controllers/bookings.controller.js";
import {
  listAdminBookings,
  updateAdminBookingStatus,
} from "../controllers/admin-bookings.controller.js";
import {
  createAdminService,
  deleteAdminService,
  listAdminServices,
  updateAdminService,
} from "../controllers/admin-services.controller.js";
import {
  cancelCustomerBooking,
  listCustomerBookings,
} from "../controllers/customer-bookings.controller.js";
import {
  createCheckoutSession,
  handleStripeWebhook,
} from "../controllers/payments.controller.js";
import { getHealth } from "../controllers/health.controller.js";
import {
  getSalon,
  listSalons,
} from "../controllers/salons.controller.js";
import {
  getService,
  listServices,
} from "../controllers/services.controller.js";
import {
  getSpecialist,
  listSpecialists,
} from "../controllers/specialists.controller.js";
import {
  requireAdminAssertion,
  requireCustomerAssertion,
} from "../middleware/admin-assertion.js";

export const apiRouter = Router();
const adminRouter = Router();
const customerRouter = Router();

apiRouter.get("/health", getHealth);
apiRouter.get("/salons", listSalons);
apiRouter.get("/salons/:id", getSalon);
apiRouter.get("/specialists", listSpecialists);
apiRouter.get("/specialists/:id", getSpecialist);
apiRouter.get("/services", listServices);
apiRouter.get("/services/:id", getService);
apiRouter.post("/bookings", createBooking);

adminRouter.use((_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});
adminRouter.use(requireAdminAssertion);
adminRouter.get("/bookings", listAdminBookings);
adminRouter.patch("/bookings/:id/status", updateAdminBookingStatus);
adminRouter.get("/services", listAdminServices);
adminRouter.post("/services", createAdminService);
adminRouter.patch("/services/:id", updateAdminService);
adminRouter.delete("/services/:id", deleteAdminService);
apiRouter.use("/admin", adminRouter);

customerRouter.use((_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});
customerRouter.use(requireCustomerAssertion);
customerRouter.get("/bookings", listCustomerBookings);
customerRouter.patch("/bookings/:id/cancel", cancelCustomerBooking);
customerRouter.post(
  "/bookings/:id/checkout-session",
  createCheckoutSession,
);
apiRouter.use("/customer", customerRouter);

apiRouter.post("/webhooks/stripe", handleStripeWebhook);
