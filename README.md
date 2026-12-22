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
│   ├── src/app.ts                # Express app, routes, and Vercel default export
│   ├── src/server.ts             # Local server entrypoint
│   ├── src/config/               # Environment validation and DB connection
│   ├── src/models/               # Mongoose models
│   ├── src/routes/               # Auth-protected API routes (admin, operator, payments, uploads, etc.)
│   ├── src/services/             # Business logic and unit tests
│   ├── src/middleware/           # JWT auth, role checks, error handling
│   └── vercel.json               # Vercel Express project configuration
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

In production, deploy the frontend and backend as **two separate Vercel projects** (Root Directory `.` and Root Directory `backend`). Each project has its own environment variable set, and the frontend uses the backend project's public URL instead of `/api` (see [Vercel Deployment](#vercel-deployment-two-projects)).

### Frontend (root `.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Browser API base URL including `/api`: `http://localhost:5050/api` locally or `https://<backend-project>.vercel.app/api` in production |
| `BACKEND_URL` | Yes in production | Backend origin for Next.js server-side fetches: `http://localhost:5050` locally or `https://<backend-project>.vercel.app` in production (falls back to `NEXT_PUBLIC_API_URL` locally) |
| `BETTER_AUTH_URL` | Yes | Public URL of the frontend app, e.g. `http://localhost:3000` locally or `https://<frontend-project>.vercel.app` in production |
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
| `BACKEND_URL` | Yes | Public base URL of the backend project used for SSLCommerz callbacks: `http://localhost:5050` locally or `https://<backend-project>.vercel.app` in production |
| `FRONTEND_URL` | Yes | Frontend origin used for CORS and payment redirects: `http://localhost:3000` locally or `https://<frontend-project>.vercel.app` in production |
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

> In production, set each project's variables separately:
>
> - Frontend project: `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`, `NEXT_PUBLIC_API_URL=https://<backend-project>.vercel.app/api`, `BACKEND_URL=https://<backend-project>.vercel.app`
> - Backend project: `FRONTEND_URL=https://<frontend-project>.vercel.app`, `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`, `BACKEND_URL=https://<backend-project>.vercel.app`
>
> Use localhost values only for local development. Local development falls back to `NEXT_PUBLIC_API_URL` for browser and server-side API calls.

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
- Set `BACKEND_URL` to the deployed backend project URL and `FRONTEND_URL` to the deployed frontend project URL when testing production callbacks, and set `SSLCOMMERZ_IS_SANDBOX=false` only with live credentials.

## Vercel Deployment (two projects)

Deploy the frontend and backend as **two separate Vercel projects**. They use the same repository and database, but each project has its own Root Directory, domain, build, and environment variables.

| Vercel project | Root Directory | Framework | Public paths |
| --- | --- | --- | --- |
| Frontend | `.` | Next.js | All pages and Better Auth under `/api/auth/*` |
| Backend | `backend` | Express (default export in `src/app.ts`) | Express API under `/api/*` |

The repository no longer uses Vercel Services (`vercel.json` at the repo root was removed). Browser requests go directly to the backend project through `NEXT_PUBLIC_API_URL`; Next.js server-side requests use `BACKEND_URL`. The backend fetches Better Auth JWKS from the frontend project at `${BETTER_AUTH_URL}/api/auth/jwks`.

### 1. Deploy the backend project

1. In Vercel, import `abeer609/ecocycle` as a new project.
2. Set **Root Directory** to `backend` and framework to **Express** (`backend/vercel.json` sets this explicitly).
3. Add these environment variables:

   - `BACKEND_URL=https://<backend-project>.vercel.app`
   - `FRONTEND_URL=https://<frontend-project>.vercel.app`
   - `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`
   - `MONGODB_URI`, `MONGODB_DB_NAME` (defaults to `waste_management`)
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_SANDBOX`

4. Deploy and verify `https://<backend-project>.vercel.app/api/health` returns `200` with JSON status `ok`.

### 2. Deploy the frontend project

1. Import the same repository as a second Vercel project (or reuse the existing Next.js project).
2. Leave **Root Directory** as `.` and framework as **Next.js**.
3. Add these environment variables:

   - `NEXT_PUBLIC_API_URL=https://<backend-project>.vercel.app/api`
   - `BACKEND_URL=https://<backend-project>.vercel.app`
   - `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`
   - `BETTER_AUTH_SECRET`, `MONGODB_URI`, `MONGODB_DB_NAME`
   - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

4. Deploy, then verify the frontend loads categories and login requests succeed.

### Migrating from the previous single project

If the existing frontend project is `https://ecocycle-blue.vercel.app`:

1. Update its `NEXT_PUBLIC_API_URL` to `https://<backend-project>.vercel.app/api` and its `BACKEND_URL` to `https://<backend-project>.vercel.app`. Keep `BETTER_AUTH_URL=https://ecocycle-blue.vercel.app`.
2. Redeploy the frontend: `NEXT_PUBLIC_API_URL` is baked at build time, so an env change alone is not enough for existing browser bundles.
3. On the new backend project, set `BACKEND_URL=https://<backend-project>.vercel.app`, `FRONTEND_URL=https://ecocycle-blue.vercel.app`, and `BETTER_AUTH_URL=https://ecocycle-blue.vercel.app`.
4. Remove obsolete `BACKEND_SERVICE_URL` and `APP_SERVICE_URL` variables from the old project; they are no longer used.
5. Update the Google OAuth redirect URI to `https://ecocycle-blue.vercel.app/api/auth/callback/google`, and configure SSLCommerz callbacks with the backend project URL.

### Notes

- Do not set `NODE_ENV=development`, `PORT`, or localhost values in Vercel.
- If the frontend URL is not known when creating the backend project, update `FRONTEND_URL` and `BETTER_AUTH_URL` on the backend project after the frontend project is created, then redeploy the backend.
- The backend compiles to CommonJS (`"type": "commonjs"`) for Vercel's Express framework, and `backend/src/app.ts` default-exports the Express app. Keep that default export intact.
- Express connects to MongoDB lazily per function instance using a cached connection promise. Ensure MongoDB Atlas allows Vercel connections (you may need `0.0.0.0/0` on the free tier), and run `npm run seed` if you need sample data and demo accounts.
- Vercel Functions have a 4.5 MB request body limit on the Hobby plan; the app currently accepts images up to 5 MB. Reduce the upload cap or use direct-to-Cloudinary uploads if you need to support the largest files on Hobby.
- For local development, keep running the two local servers separately with `npm run dev` and `cd backend && npm run dev`.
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
