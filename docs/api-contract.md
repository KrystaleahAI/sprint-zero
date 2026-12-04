# API contract

_Sprint Zero build. Stack: Express + Supabase Auth + SQLite. Level: MVP._

## Auth

All user-facing auth (sign up, log in, log out) is handled client-side via `@supabase/supabase-js`. The Express backend does not expose `/auth/*` routes.

Protected endpoints require an `Authorization: Bearer <token>` header. The token is the Supabase session access token. Express middleware validates it against Supabase's JWKS. Invalid or expired tokens return `401 Unauthorized`.

Every entity is scoped to the authenticated user by `user_id`. List endpoints return only the current user's records. Ownership is checked on every write.

## Base URL

`http://localhost:3001/api` (development).

## Data layer

SQLite via `better-sqlite3`. The database file lives at `server/data.db`. Tables are created automatically by the seed script. No external database URL required.

## Entities

- `Routine` — a named routine with emoji icon, start time, day-of-week schedule, and streak tracking
- `Task` — a timed step within a routine, with emoji icon, duration, auto-next toggle, and notes
- `Completion` — a record that a routine was completed on a given date, used for streak calculation
- `Profile` — the user's display name, stored locally (email comes from Supabase Auth)

## Endpoints

### GET /api/routines

**Purpose:** List all routines for the authenticated user
**Auth:** required
**Request body:** none
**Response:**
```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Morning Routine",
    "icon": "🌅",
    "start_time": "07:00",
    "days": ["mon", "tue", "wed", "thu", "fri"],
    "streak": 5,
    "task_count": 3,
    "total_duration": 17,
    "completed_today": false,
    "created_at": "2026-11-28T10:00:00Z"
  }
]
```
**Notes:** `streak` is computed from the `completions` table. `task_count` and `total_duration` are computed from the routine's tasks. `completed_today` checks if a completion exists for today's local date (passed as query param `?today=2026-12-02`).

---

### GET /api/routines/:id

**Purpose:** Get a single routine with its tasks
**Auth:** required
**Request body:** none
**Response:**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Morning Routine",
  "icon": "🌅",
  "start_time": "07:00",
  "days": ["mon", "tue", "wed", "thu", "fri"],
  "streak": 5,
  "completed_today": false,
  "created_at": "2026-11-28T10:00:00Z",
  "tasks": [
    {
      "id": "t1a2b3c4-d5e6-7890-abcd-ef1234567890",
      "name": "Make bed",
      "icon": "🛏️",
      "duration": 2,
      "auto_next": false,
      "notes": "Open the curtains too",
      "sort_order": 0
    },
    {
      "id": "t2a2b3c4-d5e6-7890-abcd-ef1234567890",
      "name": "Stretch",
      "icon": "🧘",
      "duration": 5,
      "auto_next": true,
      "notes": "",
      "sort_order": 1
    },
    {
      "id": "t3a2b3c4-d5e6-7890-abcd-ef1234567890",
      "name": "Journal",
      "icon": "📝",
      "duration": 10,
      "auto_next": false,
      "notes": "Write 3 things you're grateful for",
      "sort_order": 2
    }
  ]
}
```
**Notes:** Returns `404` if the routine does not exist or does not belong to the authenticated user.

---

### POST /api/routines

**Purpose:** Create a new routine (without tasks — tasks are added separately)
**Auth:** required
**Request body:**
```json
{
  "name": "Morning Routine",
  "icon": "🌅",
  "start_time": "07:00",
  "days": ["mon", "tue", "wed", "thu", "fri"]
}
```
**Response:** `201 Created`
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Morning Routine",
  "icon": "🌅",
  "start_time": "07:00",
  "days": ["mon", "tue", "wed", "thu", "fri"],
  "streak": 0,
  "completed_today": false,
  "created_at": "2026-12-02T10:00:00Z"
}
```
**Notes:** `name` and at least one day in `days` are required. `icon` defaults to "📋" if not provided. `start_time` defaults to "09:00" if not provided.

---

### PUT /api/routines/:id

**Purpose:** Update a routine's metadata (not its tasks)
**Auth:** required
**Request body:**
```json
{
  "name": "Updated Morning Routine",
  "icon": "☀️",
  "start_time": "06:30",
  "days": ["mon", "tue", "wed", "thu", "fri", "sat"]
}
```
**Response:** `200 OK`
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Updated Morning Routine",
  "icon": "☀️",
  "start_time": "06:30",
  "days": ["mon", "tue", "wed", "thu", "fri", "sat"],
  "streak": 5,
  "completed_today": false,
  "created_at": "2026-11-28T10:00:00Z"
}
```
**Notes:** Partial updates accepted — only include fields that changed. Returns `404` if not found or not owned.

---

### DELETE /api/routines/:id

**Purpose:** Delete a routine and all its tasks and completions
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Notes:** Cascading delete — removes the routine's tasks and completion records. Returns `404` if not found or not owned.

---

### GET /api/routines/:id/tasks

**Purpose:** List all tasks for a routine, ordered by sort_order
**Auth:** required
**Request body:** none
**Response:**
```json
[
  {
    "id": "t1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "routine_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Make bed",
    "icon": "🛏️",
    "duration": 2,
    "auto_next": false,
    "notes": "Open the curtains too",
    "sort_order": 0
  }
]
```
**Notes:** Returns `404` if the routine does not exist or is not owned by the user.

---

### POST /api/routines/:id/tasks

**Purpose:** Add a task to a routine
**Auth:** required
**Request body:**
```json
{
  "name": "Make bed",
  "icon": "🛏️",
  "duration": 2,
  "auto_next": false,
  "notes": "Open the curtains too"
}
```
**Response:** `201 Created`
```json
{
  "id": "t1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "routine_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Make bed",
  "icon": "🛏️",
  "duration": 2,
  "auto_next": false,
  "notes": "Open the curtains too",
  "sort_order": 0
}
```
**Notes:** `name` and `duration` are required. `duration` must be >= 1 (minutes). `icon` defaults to "✅". `auto_next` defaults to `false`. `sort_order` is auto-assigned as the next position.

---

### PUT /api/routines/:id/tasks/:taskId

**Purpose:** Update a task
**Auth:** required
**Request body:**
```json
{
  "name": "Make bed",
  "icon": "🛏️",
  "duration": 3,
  "auto_next": true,
  "notes": "Open the curtains and water the plants",
  "sort_order": 0
}
```
**Response:** `200 OK`
```json
{
  "id": "t1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "routine_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Make bed",
  "icon": "🛏️",
  "duration": 3,
  "auto_next": true,
  "notes": "Open the curtains and water the plants",
  "sort_order": 0
}
```
**Notes:** Partial updates accepted. Returns `404` if the task or routine is not found or not owned.

---

### DELETE /api/routines/:id/tasks/:taskId

**Purpose:** Delete a task from a routine
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Notes:** Returns `404` if not found or not owned. Remaining tasks' `sort_order` values are not automatically re-sequenced.

---

### POST /api/routines/:id/complete

**Purpose:** Mark a routine as completed for a given date
**Auth:** required
**Request body:**
```json
{
  "date": "2026-12-02"
}
```
**Response:** `201 Created`
```json
{
  "id": "c1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "routine_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "date": "2026-12-02",
  "streak": 6
}
```
**Notes:** `date` is required (ISO date string, e.g. `"2026-12-02"`). If a completion already exists for this routine and date, returns `409 Conflict` with `{ "error": "already_completed", "message": "Routine already completed for this date." }`. The response includes the updated streak count.

---

### GET /api/profile

**Purpose:** Get the authenticated user's profile
**Auth:** required
**Request body:** none
**Response:**
```json
{
  "user_id": "u1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "name": "Sarah Chen",
  "email": "sarah@example.com",
  "routines_summary": [
    { "routine_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890", "name": "Morning Routine", "streak": 5 },
    { "routine_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901", "name": "Evening Wind-down", "streak": 2 }
  ]
}
```
**Notes:** `email` comes from the Supabase JWT. `name` comes from the local profiles table. `routines_summary` includes all of the user's routines with their current streak.

---

### PUT /api/profile

**Purpose:** Update the user's display name
**Auth:** required
**Request body:**
```json
{
  "name": "Sarah Chen-Garcia"
}
```
**Response:** `200 OK`
```json
{
  "user_id": "u1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "name": "Sarah Chen-Garcia",
  "email": "sarah@example.com"
}
```
**Notes:** Only `name` is updatable. Email changes go through Supabase Auth, not this endpoint.

---

## Database schema (SQLite)

```sql
CREATE TABLE IF NOT EXISTS profiles (
  user_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS routines (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '📋',
  start_time TEXT DEFAULT '09:00',
  days TEXT NOT NULL,  -- JSON array: '["mon","tue","wed"]'
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES profiles(user_id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  routine_id TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '✅',
  duration INTEGER NOT NULL,  -- minutes, >= 1
  auto_next INTEGER DEFAULT 0,  -- 0 = false, 1 = true
  notes TEXT DEFAULT '',
  sort_order INTEGER NOT NULL,
  FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS completions (
  id TEXT PRIMARY KEY,
  routine_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,  -- 'YYYY-MM-DD'
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
  UNIQUE(routine_id, date)
);
```

## Conventions

- All request and response bodies are JSON.
- Timestamps are ISO 8601 strings (e.g. `"2026-01-15T09:30:00Z"`).
- IDs are UUID v4 strings generated server-side.
- The backend never returns `user_id` in list/detail response bodies — it's implicit from the session.
- `POST` returns `201 Created` with the created resource.
- `PUT` returns `200 OK` with the updated resource.
- `DELETE` returns `204 No Content`.
- Error responses use shape: `{ "error": "short_code", "message": "Human readable." }`
- `days` arrays use lowercase three-letter abbreviations: `"mon"`, `"tue"`, `"wed"`, `"thu"`, `"fri"`, `"sat"`, `"sun"`.

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response shapes. The frontend and backend engineers build against this document in parallel — shape drift breaks the build.
- Do not skip JWT middleware on protected routes.
