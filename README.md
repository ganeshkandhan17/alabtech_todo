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

### Auth (`/api/auth`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/verify` | Verify the session |
| `POST` | `/api/auth/logout` | Log out |

### Tasks (`/api/task`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/task` | Fetch tasks |
| `GET` | `/api/task/stats` | Fetch status details |
| `POST` | `/api/task` | Create a task |
| `PUT` | `/api/task` | Edit a task |
| `DELETE` | `/api/task` | Delete a task |

## Decisions

- **PostgreSQL instead of MongoDB:** I chose PostgreSQL because a Todo app has structured, relational data (users and tasks) that benefits from strict schemas for strong consistency. It also aligns best with my nearly 1.5 years of hands-on experience working with PostgreSQL.
