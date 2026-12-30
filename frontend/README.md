# TaskFlow (Frontend)

A clean, responsive task management frontend built with **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**.

This implementation uses **local sample data** (stored in `localStorage`) so the UI is fully interactive without a backend. No backend code is included or mocked as a server.

## Features

- **Auth:** login/register screens wired to the real backend, validation, password show/hide, loading states, route protection.
- **Tasks:** summary cards, search (debounced), status/priority/sort filters, URL-synced list state, server-style pagination.
- **Task management:** create/edit in a dialog (desktop) / full-screen sheet (mobile), delete confirmation, toasts.
- **UX states:** skeleton loading, per-section error + retry, empty states (no tasks / no results).
- **Design:** slate + indigo tokenized theme, light/dark mode, responsive (360/768/1280), keyboard/focus support.

## Tech stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- shadcn/ui (base-nova) + Radix/Base primitives
- React Router
- TanStack Query
- react-hook-form + zod
- lucide-react, sonner
- axios (installed for future API wiring)

## Setup

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build / type check

```bash
cd frontend
npm run build
```

`npm run build` runs TypeScript project build (`tsc -b`) and then Vite production build.

## Auth connection

`/register` and `/login` call the real backend (`POST /api/auth/register`, `POST /api/auth/login`) with `withCredentials: true` and send the returned JWT in the `Authorization` header. Tasks/summary still use local sample data until task endpoints are added.

Make sure `backend/.env` has `JWT_SECRET_KEY` and PostgreSQL connection settings (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`), and set `VITE_BACKEND_URL` in `frontend/.env`.

## Environment

Copy `.env.example` to `.env` when connecting a real backend:

```bash
cp .env.example .env
```

- `VITE_BACKEND_URL` – backend server URL (default: `http://localhost:3000`).

## Backend setup (for auth)

```bash
cd backend
cp .env.example .env
# fill DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME and JWT_SECRET_KEY
npm install
npm run dev:server
```

Then start the frontend (`npm run dev`) and register from `/register`. On success you receive `{ user, token }` plus an httpOnly `token` cookie; the token is persisted in localStorage and sent in the `Authorization: Bearer <token>` header.

## Project structure

```text
src/
  components/
    auth/        # route guards
    layout/      # app shell, auth layout
    tasks/       # task UI (filters, list, form, states)
    ui/          # shadcn/ui components
  hooks/         # theme/auth hooks
  lib/           # utils, local demo data
  pages/         # route pages
  types/         # shared TS types
```

## Notes / assumptions

- Auth (`/register`, `/login`) uses the real backend API; tasks and summary currently use local sample data (`localStorage`) until task endpoints are added.
- Task loading and CRUD live in `src/pages/tasks-page.tsx`; replace those helpers with real API calls when task endpoints are available.
- The UI follows the requested constraints: token-based colors (no hard-coded component colors), visible focus, mobile-first layout, and no extra product features beyond the spec.
