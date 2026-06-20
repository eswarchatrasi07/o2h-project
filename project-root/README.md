# Ledger — Mini Project Management Portal

A full-stack task management app built for the o2h Full Stack Developer hiring assessment.
Users can create, view, complete, delete, search, filter, sort, and paginate tasks, with a
JWT-secured login layer and dashboard statistics for the advanced version.

**Stack:** React (frontend) · Node.js + Express (backend) · file-based JSON database (see
[Assumptions](#assumptions) for why, and how to swap in MySQL/MongoDB).

---

## Project structure

```
project-root/
├─ frontend/
│  ├─ public/
│  └─ src/
│     ├─ components/    # TaskCard, StatStrip, EmptyState, LoadingSkeleton, Header
│     ├─ pages/         # Dashboard, AddTask, Login, Register
│     ├─ services/      # api.js — Axios instance + endpoint wrappers
│     └─ context/       # ThemeContext (dark mode), AuthContext (JWT)
└─ backend/
   ├─ routes/           # tasks.js, auth.js
   ├─ controllers/      # taskController.js, authController.js
   ├─ models/           # Task.js, User.js (data access layer)
   ├─ middleware/       # auth.js, validateTask.js, errorHandler.js
   ├─ config/           # db.js
   ├─ data/             # db.json — the file-based database
   └─ tests/            # tasks.test.js — Jest + Supertest
```

---

## Setup steps

### Prerequisites
- Node.js 18+ and npm
- Git

### 1. Clone and enter the project
```bash
git clone <your-repo-url>
cd project-root
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env      # adjust values if needed
npm start                 # runs on http://localhost:5000
```
Use `npm run dev` instead of `npm start` if you have `nodemon` and want auto-reload.

### 3. Frontend
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env      # points the app at the backend URL
npm start                 # runs on http://localhost:3000
```

The app opens at `http://localhost:3000` and talks to the API at `http://localhost:5000`.

### 4. Run backend tests
```bash
cd backend
npm test
```

---

## Assumptions

- **Database choice:** the brief allows MySQL or MongoDB. To keep the project runnable
  immediately with zero external services to install or configure, the backend uses
  **lowdb** (a small file-based JSON database) at `backend/data/db.json`, with the exact
  same `Task` shape the spec describes (`id`, `title`, `description`, `status`,
  `created_at`). All database access is isolated inside `models/Task.js` and
  `models/User.js` — routes and controllers never touch the storage layer directly — so
  swapping in MySQL or MongoDB later only means rewriting those two files.
- **Status values:** the spec's Add Task form only lists Pending/In Progress, but the
  Dashboard's "Complete Task" action and the filter list imply a third state. `Completed`
  is treated as a valid status reachable only via the "Mark complete" action, not from the
  Add Task form.
- **Authentication:** the core flow (view/add/complete/delete/filter tasks) does **not**
  require login, since the base spec describes no auth. JWT login/register (the Advanced
  Version requirement) is implemented as an additive layer — `/auth/register`,
  `/auth/login`, `/auth/me` — that's ready to gate task routes per-user if needed, but
  tasks are currently shared/global rather than scoped per-user, since the base spec's
  Task table has no `user_id` field.
- **IDs:** tasks use UUID strings rather than auto-increment integers, since the database
  is file-based rather than a relational engine with native auto-increment.
- **Search** matches against both task title and description (case-insensitive substring).

---

## API documentation

Base URL: `http://localhost:5000`

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | List tasks. Supports query params below. |
| GET | `/tasks/stats` | Dashboard statistics (total/pending/in-progress/completed). |
| GET | `/tasks/:id` | Fetch a single task by id. |
| POST | `/tasks` | Create a task. |
| PUT | `/tasks/:id` | Update a task (status, title, and/or description). |
| DELETE | `/tasks/:id` | Delete a task. |

**GET /tasks query parameters** (all optional):
| Param | Example | Effect |
|---|---|---|
| `status` | `Pending` | Filter by exact status |
| `search` | `login` | Case-insensitive match on title/description |
| `sortBy` | `created_at` \| `title` \| `status` | Field to sort by (default `created_at`) |
| `order` | `asc` \| `desc` | Sort direction (default `desc`) |
| `page` | `1` | Page number (1-indexed) |
| `limit` | `9` | Items per page |

Response shape:
```json
{
  "data": [ { "id": "...", "title": "...", "description": "...", "status": "Pending", "created_at": "..." } ],
  "pagination": { "total": 12, "page": 1, "limit": 9, "totalPages": 2 }
}
```

**POST /tasks** request body:
```json
{
  "title": "Build Login Page",
  "description": "Create a responsive login page",
  "status": "Pending"
}
```
- `title`: required, non-empty.
- `description`: required, minimum 20 characters.
- `status`: optional, one of `Pending` / `In Progress` / `Completed` (defaults to `Pending`).

**PUT /tasks/:id** request body (any subset):
```json
{ "status": "Completed" }
```

**DELETE /tasks/:id** — no body required.

### Auth (Advanced Version)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create an account. Body: `{ name, email, password }`. Returns `{ token, user }`. |
| POST | `/auth/login` | Log in. Body: `{ email, password }`. Returns `{ token, user }`. |
| GET | `/auth/me` | Returns the logged-in user. Requires `Authorization: Bearer <token>`. |

### Error format
All errors return:
```json
{ "message": "Human-readable description", "errors": ["optional", "field-level details"] }
```

---

## Features implemented

**Frontend**
- Dashboard with task cards (title, description, status, created date, complete/delete actions)
- Add Task form with client-side validation (required title, 20-char minimum description)
- Status filter, free-text search, sort (newest/oldest/title), pagination
- Responsive, mobile-friendly layout
- Loading skeleton state and empty state (with a distinct empty state for "no results from filters")
- Dark mode toggle (bonus)
- Dashboard statistics: total / pending / in progress / completed (Advanced Version)
- JWT login & registration pages (Advanced Version)

**Backend**
- REST API exactly matching the spec (`GET/POST /tasks`, `PUT/DELETE /tasks/:id`)
- Search, sort, and pagination support on `GET /tasks` (Advanced Version)
- `GET /tasks/stats` for dashboard statistics (Advanced Version)
- JWT auth endpoints: register, login, me (Advanced Version)
- Input validation middleware with clear error messages
- Centralized error handling (404 + generic error handler)
- Jest + Supertest unit/integration tests covering tasks and auth (Advanced Version)

---

## Suggested Git commit sequence

```
git init
git add backend/
git commit -m "Initial project setup"
git add backend/routes backend/controllers backend/models
git commit -m "Implemented task APIs"
git add frontend/src/pages/Dashboard.js frontend/src/components
git commit -m "Added React Dashboard"
git add frontend/src/services frontend/src/pages/AddTask.js
git commit -m "Integrated frontend with backend"
git add README.md
git commit -m "Updated README"
```
