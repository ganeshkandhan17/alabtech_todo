# TaskFlow

A task management app with a **React + TypeScript + Vite + Tailwind/shadcn** frontend and an **Express + PostgreSQL** backend.

## Setup

### 1. Environment files

Copy the provided examples and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend port (default `3000`) |
| `CLIENT_ORIGIN` | Allowed CORS origin (default `http://localhost:5173`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL connection |
| `JWT_SECRET_KEY` | Secret used to sign JWTs |
| `AUTH_TOKEN_KEY` | Name of the httpOnly cookie holding the JWT (e.g. `authToken`) |
| `IS_LOGGED_IN_KEY` | Name of the non-httpOnly flag cookie (e.g. `isLoggedIn`) |
| `COOKIE_SECURE` | `true` for HTTPS-only cookies |

`frontend/.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_BACKEND_URL` | Backend base URL (default `http://localhost:3000`) |
| `VITE_LIMIT` | Tasks fetched per page (default `10`) |
| `VITE_IS_LOGGED_IN_KEY` | Must match backend `IS_LOGGED_IN_KEY` so client guards can read the flag |

### 2. Database

Create the PostgreSQL database and the two tables used by the backend:

- `user_accounts` (`id`, `name`, `email`, `password_hash`, `user_status`, ...)
- `task_details` (`id`, `user_id`, `title`, `description`, `task_status`, `priority`, `due_date`, `created_at`, `updated_at`)

### 3. Run

```bash
cd backend && npm install && npm run dev:server
# in another terminal
cd frontend && npm install && npm run dev
```

Build check: `cd frontend && npm run build`.

## API endpoints

All responses are JSON. Validation errors return `400` with:
```json
{ "message": "Validation failed.", "errors": [{ "field": "...", "message": "..." }] }
```

### Auth (`/api/auth`)

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account. |
| `POST` | `/api/auth/login` | Sign in. |
| `GET` | `/api/auth/verify` | Validate the session cookie and return the user. |
| `POST` | `/api/auth/logout` | Clear both auth cookies. |

**`POST /api/auth/register`**
- Body: `name` (required, ≤150), `email` (required, valid, ≤255, lowercased), `password` (8–65 chars), `confirmPassword` (must match `password`).
- `201`: `{ "status": "success", "message": "Account created successfully." }` + sets `AUTH_TOKEN_KEY` (JWT, 180 days) and `IS_LOGGED_IN_KEY=true` (non-httpOnly).
- `409`: `{ "message": "An account with this email already exists." }`

**`POST /api/auth/login`**
- Body: `email`, `password`.
- `200`: `{ "user": { "name", "email" }, "token" }` + sets `AUTH_TOKEN_KEY` (7 days) and `IS_LOGGED_IN_KEY=true`.
- `401`: `{ "message": "Invalid email or password." }`

**`GET /api/auth/verify`**
- Reads the JWT from `req.cookies[AUTH_TOKEN_KEY]`.
- `200`: `{ "user": { "name", "email" } }`.
- `401`: `{ "message": "Unauthorized" }` — **clears both cookies** (`AUTH_TOKEN_KEY` and `IS_LOGGED_IN_KEY`).

**`POST /api/auth/logout`**
- Clears both cookies; returns `200 { "message": "Logged out successfully." }`.

### Tasks (`/api/task`)

All task routes run `requireAuth`, which verifies the JWT from `AUTH_TOKEN_KEY` and sets `req.user`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/task` | Paginated, filtered, sorted list of active tasks. |
| `GET` | `/api/task/stats` | Status counts and overdue count for the signed-in user. |
| `POST` | `/api/task` | Create a task. |
| `PUT` | `/api/task` | Update a task (`taskId` in body). |
| `DELETE` | `/api/task?taskId=<uuid>` | Soft-delete a task. |

**`GET /api/task`**
- Query params:
  - `limit` (int `1–100`, default `10`), `offset` (int `≥0`, default `0`)
  - `searchFilter` (≤255 chars; case-insensitive `ILIKE` on `title` or `description`)
  - `statusFilter` (`all` | `todo` | `in_progress` | `done`, default `all`)
  - `priorityFilter` (`all` | `low` | `medium` | `high`, default `all`)
  - `sortBy` (`newest` | `due_date` | `priority`, default `newest`)
- `200`: `{ "message": "Tasks fetched successfully.", "tasks": [...] }`. Each row uses DB snake_case fields: `id`, `title`, `description`, `task_status`, `priority`, `due_date`, `created_at`, `updated_at`. Tasks with `task_status = 'inactive'` are excluded.
- `sortBy=due_date` sorts `due_date ASC NULLS LAST`; `sortBy=priority` orders high → medium → low.

**`GET /api/task/stats`**
- `200`: `{ "message": "Task stats fetched successfully.", "stats": { "total", "todo", "in_progress", "done", "overdue" } }`. Counts active tasks only; `overdue` counts tasks with `due_date < CURRENT_DATE` and `task_status != 'done'`. The frontend maps `in_progress` → `inProgress`.

**`POST /api/task`**
- Body: `title` (required, ≤255), `description` (optional), `status` (`todo|in_progress|done`, default `todo`), `priority` (`low|medium|high`, default `medium`), `dueDate` (optional ISO 8601).
- `201`: `{ "message": "Task created successfully.", "taskId": "<uuid>" }`.

**`PUT /api/task`**
- Body: `taskId` (required UUID), `title` (required, ≤255), `description`, `status`, `priority`, `dueDate` (same rules as create).
- `200`: `{ "message": "Task updated successfully.", "taskId" }`.
- `404`: `{ "message": "Failed to update task" }` when the active task is not found for that user.

**`DELETE /api/task?taskId=<uuid>`**
- Query: `taskId` (required UUID).
- Soft delete: sets `task_status = 'inactive'` and updates `updated_at`.
- `200`: `{ "message": "Task deleted successfully." }`.

## Decisions and unfinished work

- **Auth via cookies:** the JWT lives in an httpOnly cookie (`AUTH_TOKEN_KEY`), while a separate non-httpOnly flag (`IS_LOGGED_IN_KEY`) lets the React frontend check login state with `react-cookie` for route guards. Failed verification and logout clear both cookies.
- **Validation & SQL:** `express-validator` checks all inputs; task filtering uses parameterized SQL with a dynamically built `condition` string and fixed `LIMIT $2 OFFSET $3` params.
- **Frontend data flow:** plain `axios` with `.then()/.catch()/.finally()`, `toast.error` on failures, a reusable `useDebounce` hook for search, `dayjs` for date formatting, and `formatTask` / `formatStats` mappers from snake_case DB rows to camelCase UI types.
- **Unfinished / notes:**
  - No `total` count is returned by `GET /api/task`; "load more" stops when fewer than `limit` rows come back.
  - No automated tests or DB migration script are included; tables must be created manually.
  - Task endpoints rely on the auth cookie only (no `Authorization: Bearer` header support).
  - No password reset, email verification, or role management.
