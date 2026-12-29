# TaskFlow (Frontend)

A clean, responsive task management frontend built with **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**.

This implementation uses **local sample data** (stored in `localStorage`) so the UI is fully interactive without a backend. No backend code is included or mocked as a server.

## Features

- **Auth UI (demo):** login/register screens, validation, password show/hide, loading states, route protection.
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

## Demo credentials

- **Email:** `alex@taskflow.app`
- **Password:** `password123`

You can also register a local demo user from the register page.

## Environment

Copy `.env.example` to `.env` when connecting a real backend:

```bash
cp .env.example .env
```

- `VITE_API_BASE_URL` – base URL for the real API (not required for the local demo mode).

## Project structure

```text
src/
  components/
    auth/        # route guards
    layout/      # app shell, auth layout
    tasks/       # task UI (filters, list, form, states)
    ui/          # shadcn/ui components
  hooks/         # theme/auth hooks
  lib/           # utils, local demo data/api
  pages/         # route pages
  types/         # shared TS types
```

## Notes / assumptions

- **No backend contract was available in the repo**, so the app runs in a self-contained demo mode using local sample data (`localStorage`).
- Auth is demo-only (client-side). Replace `src/hooks/use-auth.tsx` and `src/lib/api.ts` with real API calls when the backend contract is provided.
- The UI follows the requested constraints: token-based colors (no hard-coded component colors), visible focus, mobile-first layout, and no extra product features beyond the spec.
