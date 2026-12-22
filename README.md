# EcoCycle — Smart Waste Collection & Recycling Platform

A full-stack waste management platform where **customers** request waste pickups, **admins** manage categories, service areas, operators, and requests, and **operators** schedule pickups, record collections, calculate final fees, and document recycling.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Express**, **MongoDB**, and **Better Auth**.

## Features

### Public Website

- Responsive landing page with hero, dynamic waste categories, benefits, workflow, and recycling awareness sections.
- Public **Services** and **Waste Categories** pages backed by admin-managed category records.
- About, Privacy Policy, and Terms pages.
- Authentication-aware navbar and footer with links and category shortcuts.

### Authentication & Authorization

- Better Auth email/password registration and login, plus optional Google OAuth.
- Public registration creates **customer** accounts only; role selection is blocked server-side.
- Admin accounts are created through the secure setup script; admins create operator accounts.
- JWT tokens issued by Better Auth are verified on every protected Express request with `Authorization: Bearer <token>`.
- Middleware protects `/dashboard`, `/operator`, and `/admin`; role checks redirect users to the correct dashboard or the access-denied page.
- Unauthorized and access-denied pages are included.

### Customer Dashboard

- Overview stats and recent requests.
- Multi-step request wizard: categories, estimated weights/descriptions/images, pickup details, review, and submission.
- Search, status filter, sort, and pagination for collection requests.
- Request detail view with status timeline, operator info, fees, payment status, collection details, recycling summary, cancellation rules, and PDF payment receipts.
- Payment history with payment detail views and SSLCommerz checkout flow.
- Profile viewing/editing.
- Gemini-powered waste management assistant with markdown-rendered responses and full-height chat layout.

### Operator Dashboard

- Overview cards and charts for assigned requests, collection weight, and category distribution.
- Search, filter, sort, and paginate assigned requests.
- Confirm pickup schedule and time slot.
- Record collected weights per category, collection date, proof image, and notes.
- Confirm backend-calculated final fee.
- Record recyclable/non-recyclable weights per category, recycling center, and processing notes.
- Mark requests complete once all categories are processed.

### Admin Dashboard

- Platform overview cards and charts for requests, revenue, waste, status, and recycled vs. non-recycled weight.
- CRUD for waste categories with image upload, pricing, active status, and safe delete/deactivate behavior.
- Create and manage operator accounts, including activation/deactivation and assigned-request stats.
- CRUD for service areas with activation/deactivation.
- Request management: search, status/payment filters, sorting, pagination, details, approve/assign, reject, reassign, and cancel.

### Additional Features

- **In-app notifications** stored in MongoDB for request creation, approval, rejection, reassignment, scheduling, collection, payment completion, recycling completion, request completion, and cancellation. Includes an unread badge, notification panel, mark-as-read / mark-all, and links to relevant requests/payments across all three role dashboards.
- **Image uploads** through Cloudinary for category, profile, waste, and collection-proof images (JPEG/PNG/WebP, up to 5 MB).
- **SSLCommerz** payment initiation, server-side verification, callback/IPN handling, duplicate-payment protection, and retry support.
- **Custom error and loading pages**: 404, 500, global error boundary, loading state, unauthorized, and access denied.
- **Responsive layout** across mobile, tablet, and desktop with sidebar/mobile drawer navigation.

## Tech Stack

| Area | Tools |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn-style UI, Radix UI, TanStack Query, React Hook Form, Zod, Recharts, Motion |
| Auth | Better Auth with MongoDB adapter, JWT plugin, admin plugin |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Zod, Helmet, CORS, Multer |
| Database | MongoDB / MongoDB Atlas |
| AI | Google Gemini API (`@google/genai`) |
| Payments | SSLCommerz |
| Images | Cloudinary |
| Docs/Receipts | jsPDF, react-markdown, remark-gfm |

## Project Structure

```text
.
├── app/
│   ├── (public)/                 # Home, about, services, categories, legal pages
│   ├── (auth)/                   # Login and register
│   ├── dashboard/                # Customer dashboard, assistant, requests, payments, profile
│   ├── operator/                 # Operator dashboard, requests, recycling
│   ├── admin/                    # Admin dashboard, categories, areas, operators, customers, requests
│   ├── api/auth/[...all]/        # Better Auth route handler
│   ├── unauthorized/             # Unauthorized page
│   ├── access-denied/            # Access denied page
│   └── error.tsx / global-error.tsx / not-found.tsx / loading.tsx
├── components/                   # UI primitives, layouts, dashboards, chat, notifications
├── lib/                          # API clients, auth client/config, constants, formatters
├── proxy.ts                      # Route protection middleware helper
├── scripts/                      # Database seed and admin creation scripts
├── backend/
│   ├── src/app.ts                # Express app and route mounting
│   ├── src/index.ts              # Vercel Express service entrypoint (default export)
│   ├── src/server.ts             # Local server entrypoint
│   ├── src/config/               # Environment validation and DB connection
│   ├── src/models/               # Mongoose models
│   ├── src/routes/               # Auth-protected API routes (admin, operator, payments, uploads, etc.)
│   ├── src/services/             # Business logic and unit tests
│   └── src/middleware/           # JWT auth, role checks, error handling
├── vercel.json                   # Vercel Services project configuration
└── public/                       # Static assets
```

## Prerequisites

- Node.js 20+ and npm
- A MongoDB database (MongoDB Atlas recommended) or local MongoDB
- A Cloudinary account for image uploads (optional for basic local use)
- A Google Gemini API key for the assistant (optional for non-AI features)
- SSLCommerz sandbox store credentials for payment testing (optional for non-payment features)
- Google OAuth credentials if you want Google sign-in (optional)

## Environment Variables

Two env files are used for local development. Copy the examples before starting:

```bash
cp .env.example .env.local
cp backend/.env.example backend/.env
```

On Vercel Services, both services share one project-level environment variable set. Use `/api` for `NEXT_PUBLIC_API_URL` and set `BETTER_AUTH_URL`, `BACKEND_URL`, and `FRONTEND_URL` to the project's public Vercel URL (see [Vercel Services Deployment](#vercel-services-deployment)).

### Frontend (root `.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | API base URL including `/api`, e.g. `http://localhost:5050/api` locally or `/api` on Vercel Services |
| `BETTER_AUTH_URL` | Yes | Public URL of the app, e.g. `http://localhost:3000` locally or the Vercel project URL |
| `BETTER_AUTH_SECRET` | Yes in production | Strong random secret (32+ characters). A dev-only fallback exists; always set this for deployment. |
| `MONGODB_URI` | Yes | MongoDB connection string used by Better Auth and the seed/admin scripts |
| `MONGODB_DB_NAME` | No | Database name, defaults to `waste_management` |
| `GOOGLE_CLIENT_ID` | No | Enables Google login together with the client secret |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | No | Override default demo admin credentials for `npm run seed` |
| `SEED_OPERATOR_EMAIL` / `SEED_OPERATOR_PASSWORD` | No | Override default demo operator credentials |
| `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD` | No | Override default demo customer credentials |

When using Google OAuth, add the authorized redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` in Google Cloud Console.

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production` (default `development`) |
| `PORT` | No | Express port, default `5050` |
| `BACKEND_URL` | Yes | Public base URL used for SSLCommerz callbacks: `http://localhost:5050` locally, or the shared Vercel project URL when deployed (the `/api` rewrite routes callbacks to Express) |
| `FRONTEND_URL` | Yes | Frontend origin used for CORS and payment redirects: `http://localhost:3000` locally, or the shared Vercel project URL |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `MONGODB_DB_NAME` | No | Database name, defaults to `waste_management` |
| `BETTER_AUTH_URL` | Yes | Must match the frontend `BETTER_AUTH_URL`; used for JWT issuer/audience validation and to fetch the public `/api/auth/jwks` endpoint. |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name; uploads return `503` when unset |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |
| `GEMINI_API_KEY` | No | Gemini API key for the customer waste assistant |
| `GEMINI_MODEL` | No | Optional Gemini model override (defaults to `gemini-3.5-flash-lite`) |
| `SSLCOMMERZ_STORE_ID` | No | SSLCommerz store ID; payment initiation returns `503` when unset |
| `SSLCOMMERZ_STORE_PASSWORD` | No | SSLCommerz store password |
| `SSLCOMMERZ_IS_SANDBOX` | No | `true` for sandbox, `false` for live (default `true`) |

> Keep `BETTER_AUTH_URL`, `BACKEND_URL`, `FRONTEND_URL`, and `NEXT_PUBLIC_API_URL` consistent with the URLs you use locally or in deployment.
>
> When deployed with Vercel Services, Vercel injects `BACKEND_SERVICE_URL` into the Next.js service from the binding in `vercel.json`. Do not set this binding variable yourself. Local development falls back to `NEXT_PUBLIC_API_URL` for all direct API calls.

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   cd backend && npm install
   cd ..
   ```

2. **Configure environment files** (`.env.local` and `backend/.env`) as described above.

3. **Seed sample data and demo accounts**

   ```bash
   npm run seed
   ```

   The seed script creates sample waste categories, service areas, recycling centers, and the three demo accounts. It is idempotent for existing records.

   To create an additional admin account securely instead:

   ```bash
   npm run create-admin -- admin@example.com "StrongPass123!" "Admin Name" "+8801700000000"
   ```

4. **Start the backend**

   ```bash
   cd backend
   npm run dev
   ```

   API runs at `http://localhost:5050` with health check at `http://localhost:5050/api/health`.

5. **Start the frontend** (in another terminal, from the repo root)

   ```bash
   npm run dev
   ```

   App runs at `http://localhost:3000`.

## Demo Credentials

Default accounts created by `npm run seed` (override with `SEED_*` env variables before seeding):

| Role | Email | Password | Dashboard |
| --- | --- | --- | --- |
| Admin | `admin@ecocycle.com` | `Admin123!` | `/admin/dashboard` |
| Operator | `operator@ecocycle.com` | `Operator123!` | `/operator/dashboard` |
| Customer | `customer@ecocycle.com` | `Customer123!` | `/dashboard` |

Change these credentials before deploying publicly.

## Testing & Quality Checks

### Backend

```bash
cd backend
npm run typecheck
npm test
```

The backend test suite uses Node's built-in test runner with `tsx` and covers fee calculation, request transitions, request numbering, query/pagination helpers, image upload validation, admin helpers, recycling validation, SSLCommerz helpers, pickup-time rules, waste-assistant handling, and notification serialization.

### Frontend

```bash
npm run lint
npx tsc --noEmit
npm run build
```

### Manual QA Checklist

- Register/login as a customer; verify protected routes redirect to login when signed out and role checks block cross-role dashboard access.
- Create a collection request and confirm it appears in the admin request list.
- As admin, approve/assign, reject, reassign, and cancel requests; verify notifications and customer/operator visibility.
- As operator, confirm schedule, record collection, confirm final fee, and record recycling; verify status transitions.
- As customer, cancel eligible requests, complete SSLCommerz sandbox payment, view payment history/receipts, and view recycling results.
- Check the notification bell in customer, admin, and operator dashboards: unread badge, mark one read, mark all read, links to requests/payments, and mobile panel behavior.
- Test admin CRUD screens, mobile navigation/drawer, image uploads, AI assistant chat rendering, and custom 404/500/unauthorized/access-denied pages.

## Payment Integration Notes

- Customers initiate payment from `/dashboard/payments` (via the request detail Pay Now action).
- The backend creates the SSLCommerz session using `BACKEND_URL` callbacks (`/api/payments/sslcommerz/success`, `/fail`, `/cancel`, `/ipn`) and verifies successful transactions server-side with SSLCommerz before marking payments/requests as `PAID`.
- Failed or cancelled payments remain retryable; duplicate successful payments for the same request are blocked.
- Set `BACKEND_URL` and `FRONTEND_URL` to your deployed project URL when testing production callbacks, and set `SSLCOMMERZ_IS_SANDBOX=false` only with live credentials.

## Vercel Services Deployment

The repository root contains a `vercel.json` that deploys the whole app as **one Vercel project with two services** sharing one domain and one project environment variable set:

| Service | Root | Framework | Public path | Binding |
| --- | --- | --- | --- | --- |
| `app` | `.` | Next.js | `/api/auth/*` and all non-API routes | Calls `backend` via `BACKEND_SERVICE_URL` |
| `backend` | `backend` | Express (`src/index.ts`) | `/api/*` (except `/api/auth/*`) | None |

Routing order in `vercel.json`:

1. `/api/auth/(.*)` → `app` so Better Auth routes stay in Next.js before the backend API catch-all.
2. `/api/(.*)` → `backend` (prefix preserved, so Express routes remain under `/api`).
3. `/(.*)` → `app` for pages and static assets.

Browser requests use same-origin `/api`; server-side calls use the one-way service binding: the Next.js public category fetch uses `BACKEND_SERVICE_URL`. The Express JWT middleware fetches `/api/auth/jwks` from `${BETTER_AUTH_URL}/api/auth/jwks`, which the first rewrite routes back to the Next.js service. Vercel rejects circular service bindings, so Express does not bind back to `app`.

Configure the project environment variables in Vercel:

- `NEXT_PUBLIC_API_URL=/api` (or omit it in production; `/api` is the production fallback)
- `BETTER_AUTH_URL=https://<your-project>.vercel.app`
- `BACKEND_URL=https://<your-project>.vercel.app`
- `FRONTEND_URL=https://<your-project>.vercel.app`
- `BETTER_AUTH_SECRET`, `MONGODB_URI`, and the Google/Cloudinary/Gemini/SSLCommerz values as needed

Notes:

- Do not set `BACKEND_SERVICE_URL` manually; Vercel injects it from the service binding at runtime. It is unavailable during builds and in middleware.
- Update Google OAuth redirect URIs to `<BETTER_AUTH_URL>/api/auth/callback/google`, and configure SSLCommerz with the public project URL.
- Express connects to MongoDB lazily per function instance using a cached connection promise, so serverless cold starts share one connection attempt.
- Vercel Functions have a 4.5 MB request body limit on the Hobby plan; the app currently accepts images up to 5 MB. Reduce the upload cap or use direct-to-Cloudinary uploads if you need to support the largest files on Hobby.
- To test all services together locally, link the project and run `vercel dev` (or `vercel dev --local`); bindings resolve there as well. `npm run dev` still runs the two local servers separately.
- Replace demo credentials/env values with production-safe accounts before sharing links publicly.

## Scripts Reference

From the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production Next.js server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed categories, areas, recycling centers, and demo users |
| `npm run create-admin -- <email> <password> [name] [phone]` | Create an admin account |

From `backend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express dev server with watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled backend |
| `npm run typecheck` | Typecheck without emitting |
| `npm test` | Run backend unit tests |
