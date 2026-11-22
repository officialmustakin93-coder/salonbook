# SalonBook API

The Express API is kept separate from the Next.js app. It listens on port
`4000` by default and connects to MongoDB before accepting requests.

## Setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI` to the existing database
   connection string. Set `SALONBOOK_ADMIN_ASSERTION_SECRET` to the same
   random value configured in `client/.env.local`; use at least 32 bytes and
   keep both environment files private and untracked.
2. Install dependencies with `npm install`.
3. Check database connectivity with `npm run db:check`.
4. Start the API with `npm run dev`, or use `npm run build` followed by
   `npm start`.

## Endpoints

- `GET /api/health` — API and database readiness.
- `GET /api/salons` and `GET /api/salons/:id`
- `GET /api/specialists?salonId=...` and `GET /api/specialists/:id`
- `GET /api/services?category=Hair|Nail|Skin` and `GET /api/services/:id`
- `POST /api/bookings` — create a booking after validating its salon,
  specialist, service, date, time, and customer details.
- `GET /api/admin/bookings` — list paginated bookings for the authenticated
  admin dashboard. Requires a short-lived server-signed admin assertion.
- `PATCH /api/admin/bookings/:id/status` — set a booking to `confirmed` or
  `cancelled`. Requires a short-lived server-signed admin assertion.

The API allows browser requests from `CLIENT_ORIGIN` only. Booking reads are
not exposed, so customer contact details are not returned by a public listing
endpoint. Admin endpoints are only called by the Next.js server and are not
available to browser clients.
