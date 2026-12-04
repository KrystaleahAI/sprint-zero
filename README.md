# TimeRoutine

A focused routine runner. Create a routine, add timed steps, tap start, and follow a step-by-step countdown. Streaks track how consistently you show up.

Built during the Forward Deployed Engineering Bootcamp ([multi-agent-course](https://github.com/hamzafarooq/multi-agent-course)) with Sprint Zero, an agent-driven workflow that goes from a one-line idea to a scoped PRD, API contract and working MVP.

## Features

- Sign up and log in with email and password (Supabase Auth)
- Create routines with an emoji icon, start time and days of the week
- Add timed tasks with optional auto-advance and notes
- **Today** view that shows only the routines scheduled for today
- Run a routine with a countdown timer for each step
- Per-routine streaks, updated when you finish a run
- Profile and settings pages

## Tech stack

| Layer    | Tech                                              |
| -------- | ------------------------------------------------- |
| Frontend | React 18, Vite, React Router                      |
| Backend  | Node.js, Express                                  |
| Database | SQLite (`better-sqlite3`), stored in `server/data.db` |
| Auth     | Supabase Auth; the server verifies JWTs via JWKS  |

## Project structure

```
client/   React frontend (port 5173)
server/   Express API (port 3001) + SQLite database
docs/     Product docs: PRD, scope, user stories, API contract, decisions
```

## Getting started

### Prerequisites

- Node.js 18 or later
- A free [Supabase](https://supabase.com) project. It's used only for sign-up and login; your app data is stored locally in SQLite.

### 1. Clone and install

```bash
git clone https://github.com/KrystaleahAI/sprint-zero.git
cd sprint-zero

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

In your Supabase dashboard, go to **Settings → API** and copy the **Project URL** and the **publishable (anon) key**.

**`server/.env`** (copy from `server/.env.example`):

```
SUPABASE_URL=https://your-project.supabase.co
```

**`client/.env`** (copy from `client/.env.example`):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_API_URL=http://localhost:3001/api
```

Never commit your `.env` files. They're already listed in `.gitignore`.

### 3. Run the app

In one terminal, start the API:

```bash
cd server
npm start
```

In a second terminal, start the frontend:

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), click **Sign up**, and create your first routine.

> **Tip:** If Supabase has email confirmation turned on, confirm your email before logging in, or turn it off under **Authentication → Providers → Email** while developing.

## Sample data (optional)

`server/seed.js` creates two sample routines (Morning Routine and Evening Wind-down) with a few days of streak history:

```bash
cd server
npm run seed
```

The sample data belongs to a placeholder user ID. To see it under your own account:

1. Sign up in the app.
2. In Supabase, open **Authentication → Users** and copy your user's UID.
3. Set `SEED_USER_ID` in `server/seed.js` to that UID, then run `npm run seed` again.

The seed script is idempotent, so it's safe to re-run.

## API

All endpoints except the health check require an `Authorization: Bearer <supabase-access-token>` header.

| Method | Endpoint                               | Description                 |
| ------ | -------------------------------------- | --------------------------- |
| GET    | `/api/health`                          | Health check                |
| GET    | `/api/routines?today=YYYY-MM-DD`       | List routines (with streaks) |
| POST   | `/api/routines`                        | Create a routine            |
| GET    | `/api/routines/:id`                    | Get one routine             |
| PUT    | `/api/routines/:id`                    | Update a routine            |
| DELETE | `/api/routines/:id`                    | Delete a routine            |
| GET    | `/api/routines/:id/tasks`              | List tasks                  |
| POST   | `/api/routines/:id/tasks`              | Add a task                  |
| PUT    | `/api/routines/:id/tasks/:taskId`      | Update a task               |
| DELETE | `/api/routines/:id/tasks/:taskId`      | Delete a task               |
| POST   | `/api/routines/:id/complete`           | Mark a routine done for a date |
| GET    | `/api/profile`                         | Get your profile            |
| PUT    | `/api/profile`                         | Update your profile         |

The full contract is in [docs/api-contract.md](docs/api-contract.md).

## Docs

- [PRD](docs/prd.md): problem, goals, non-goals, user stories
- [Scope](docs/scope.md)
- [User stories](docs/user-stories.md)
- [API contract](docs/api-contract.md)
- [Decisions](docs/decisions.md)
- [Reference brief](docs/reference-brief.md)
