# EcoCycle — Smart Waste Collection & Recycling Platform

A full-stack waste management platform where **customers** request waste pickups, **admins** manage categories, service areas, operators, and requests, and **operators** schedule pickups, record collections, calculate final fees, and document recycling.

This repository contains the **frontend** (Next.js 16 App Router, TypeScript, Tailwind CSS, Better Auth); the Express backend runs from a separate repository and shares the same MongoDB database.

## Features

### Public Website

- Responsive landing page with hero, dynamic waste categories, benefits, workflow, and recycling awareness sections.
- Public **Services** and **Waste Categories** pages backed by admin-managed category records.
- About, Privacy Policy, and Terms pages.
- Authentication-aware navbar and footer with links and category shortcuts.

### Authentication & Authorization

- Better Auth email/password registration and login, plus optional Google OAuth.
- Public registration creates **customer** accounts only; role selection is blocked server-side.
- Admin accounts are provisioned during database setup; admins create operator accounts.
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
| Backend (separate repo) | Node.js, Express 5, TypeScript, Mongoose, Zod, Helmet, CORS, Multer |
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

Copy the example before starting:

```bash
cp .env.example .env.local
```

The Express backend runs from a separate repository and is deployed independently. In production, this frontend points at the backend project's public URL instead of `/api` (see [Vercel Deployment](#vercel-deployment)).

### Frontend (root `.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Browser API base URL including `/api`: `http://localhost:5050/api` locally or `https://<backend-project>.vercel.app/api` in production |
| `BACKEND_URL` | Yes in production | Backend origin for Next.js server-side fetches: `http://localhost:5050` locally or `https://<backend-project>.vercel.app` in production (falls back to `NEXT_PUBLIC_API_URL` locally) |
| `BETTER_AUTH_URL` | Yes | Public URL of the frontend app, e.g. `http://localhost:3000` locally or `https://<frontend-project>.vercel.app` in production |
| `BETTER_AUTH_SECRET` | Yes in production | Strong random secret (32+ characters). A dev-only fallback exists; always set this for deployment. |
| `MONGODB_URI` | Yes | MongoDB connection string used by Better Auth |
| `MONGODB_DB_NAME` | No | Database name, defaults to `waste_management` |
| `GOOGLE_CLIENT_ID` | No | Enables Google login together with the client secret |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |

When using Google OAuth, add the authorized redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` in Google Cloud Console.

### Backend (separate repository)

Backend variables (such as `FRONTEND_URL`, `BACKEND_URL`, `BETTER_AUTH_URL`, `MONGODB_URI`, Cloudinary, Gemini, and SSLCommerz credentials) are configured on the separate backend project. Set `FRONTEND_URL` and `BETTER_AUTH_URL` to this frontend's public URL, and `BACKEND_URL` to the backend's own public URL.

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
   ```

2. **Configure environment** (`.env.local`) as described above.

3. **Start the backend** from its separate repository.

   API runs at `http://localhost:5050` with health check at `http://localhost:5050/api/health`.

4. **Start the frontend** (in another terminal, from this repo root)

   ```bash
   npm run dev
   ```

   App runs at `http://localhost:3000`.

## Demo Credentials

Demo accounts provisioned in the database during seeding:

| Role | Email | Password | Dashboard |
| --- | --- | --- | --- |
| Admin | `admin@ecocycle.com` | `Admin123!` | `/admin/dashboard` |
| Operator | `operator@ecocycle.com` | `Operator123!` | `/operator/dashboard` |
| Customer | `customer@ecocycle.com` | `Customer123!` | `/dashboard` |

Change these credentials before deploying publicly.

## Testing & Quality Checks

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
- Set `BACKEND_URL` and `FRONTEND_URL` on the backend project when testing production callbacks, and set `SSLCOMMERZ_IS_SANDBOX=false` only with live credentials.

## Vercel Deployment

This repository contains the Next.js frontend and is deployed as its own Vercel project. The Express backend is deployed from its separate repository and uses the same MongoDB database.

| Vercel project | Repository | Framework | Public paths |
| --- | --- | --- | --- |
| Frontend | this repo | Next.js | All pages and Better Auth under `/api/auth/*` |
| Backend | separate backend repo | Express | API under `/api/*` |

Browser requests go directly to the backend project through `NEXT_PUBLIC_API_URL`; Next.js server-side requests use `BACKEND_URL`. The backend fetches Better Auth JWKS from the frontend project at `${BETTER_AUTH_URL}/api/auth/jwks`.

### Deploy the frontend project

1. In Vercel, import this repository as a project with **Root Directory** `.` and framework **Next.js**.
2. Add these environment variables:

   - `NEXT_PUBLIC_API_URL=https://<backend-project>.vercel.app/api`
   - `BACKEND_URL=https://<backend-project>.vercel.app`
   - `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`
   - `BETTER_AUTH_SECRET`, `MONGODB_URI`, `MONGODB_DB_NAME`
   - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

3. Deploy, then verify the frontend loads categories and login requests succeed.

### Backend project

Deploy the Express backend from its own repository and configure it with:

- `BACKEND_URL=https://<backend-project>.vercel.app`
- `FRONTEND_URL=https://<frontend-project>.vercel.app`
- `BETTER_AUTH_URL=https://<frontend-project>.vercel.app`
- `MONGODB_URI`, `MONGODB_DB_NAME` (defaults to `waste_management`)
- Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_SANDBOX`

Verify `https://<backend-project>.vercel.app/api/health` returns `200` with JSON status `ok`.

### Notes

- Do not set `NODE_ENV=development`, `PORT`, or localhost values in Vercel.
- `NEXT_PUBLIC_API_URL` is baked into the browser bundle at build time, so redeploy the frontend after changing it.
- If the frontend URL is not known when creating the backend project, update `FRONTEND_URL` and `BETTER_AUTH_URL` on the backend project after the frontend project is created, then redeploy the backend.
- Ensure MongoDB Atlas allows Vercel connections (you may need `0.0.0.0/0` on the free tier).
- Vercel Functions have a 4.5 MB request body limit on the Hobby plan; the backend accepts images up to 5 MB, so reduce the upload cap or use direct-to-Cloudinary uploads if needed.
- Update the Google OAuth redirect URI to `https://<frontend-project>.vercel.app/api/auth/callback/google`, and configure SSLCommerz callbacks with the backend project URL.
- For local development, run the backend from its separate repository on `http://localhost:5050` alongside `npm run dev`.
- Replace demo credentials/env values with production-safe accounts before sharing links publicly.

## Scripts Reference

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production Next.js server |
| `npm run lint` | Run ESLint |
