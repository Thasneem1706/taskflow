# TaskFlow

A task management app with a dashboard, task list, task details and a team directory.

- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, Zod
- **Database:** MongoDB with Mongoose

A task can be assigned to one team member, or left unassigned.

## 1. Set up MongoDB (Windows)

You need Node.js 20.19 or newer and MongoDB Community Server.

1. Download the MSI from <https://www.mongodb.com/try/download/community>.
2. Choose the **Complete** setup and keep **Install MongoDB as a Service** selected.
3. Check the service in PowerShell:

   ```powershell
   Get-Service MongoDB
   ```

   If it is stopped, run `Start-Service MongoDB` in PowerShell opened as administrator.

The database and its collections are created the first time the backend starts.

On macOS or Linux, follow the [MongoDB installation guide](https://www.mongodb.com/docs/manual/administration/install-community/).

## 2. Start the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env   # only if .env does not exist yet
npm run dev
```

The API runs at <http://127.0.0.1:5000/api>. Check it at <http://127.0.0.1:5000/api/health>.

## 3. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

## Settings

| File | Variable | Default | Purpose |
| --- | --- | --- | --- |
| `backend/.env` | `PORT` | `5000` | API port |
| `backend/.env` | `MONGODB_URI` | `mongodb://127.0.0.1:27017/taskflow` | Database connection (required) |
| `backend/.env` | `HOST` | `127.0.0.1` | Interface the API listens on |
| `frontend/.env` | `API_PROXY_TARGET` | `http://127.0.0.1:5000` | Optional; set it if you change `PORT` |

The API has no login, so keep `HOST` at its default unless you trust everyone on your network.

## Sample data

The first start creates 12 tasks and 5 team members. The `seedrecords` collection remembers this, so
restarts never add duplicates or bring back samples you deleted.

To start over, stop the backend, delete the `taskflow` database (for example in MongoDB Compass) and
start the backend again. This also deletes any tasks you created.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database status |
| GET | `/api/dashboard` | Statistics, upcoming and recently updated tasks |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PATCH | `/api/tasks/:id` | Update the fields you send |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/team-members` | List team members |
| POST | `/api/team-members` | Add a team member |
| PATCH | `/api/team-members/:id` | Update the fields you send |
| DELETE | `/api/team-members/:id` | Delete a member and unassign their tasks |

`GET /api/tasks` accepts `status`, `priority`, `search`, `overdue=true`,
`sort` (`newest`, `dueDate`, `priority`), `page` and `limit` (up to 100).

Task ids are simple numbers (`/api/tasks/1`). They are assigned automatically, and the number of a
deleted task is not used again.

Task fields:

- `title`: required, 3 to 120 characters
- `description`: up to 2000 characters
- `status`: `todo`, `in-progress`, `in-review` or `done`
- `priority`: `low`, `medium`, `high` or `urgent`
- `dueDate`: `YYYY-MM-DD` or `null`
- `assigneeId`: id of an existing team member, or `null` for unassigned

Task responses also include `assignee` (`id`, `name` and `role`, or `null`). It is read-only; send
`assigneeId` to change it.

Team member fields: `name`, `email` (unique), `role` and `department` are required; `location` is optional.

Errors look like `{ "error": { "message": "...", "details": [{ "field": "...", "message": "..." }] } }`.

## Project structure

```
backend/src/
  routes/ → controllers/ → services/ → models/
  validators/   Zod schemas
  middleware/   validation and error handling
  seed/         sample data
  config/       environment and database connection
frontend/src/
  pages/        Dashboard, Tasks, Task details, Team
  components/   shared UI
  api/          HTTP client
  hooks/        data loading
```

## Tests

With MongoDB running, run `npm test` in `backend`. The tests create a temporary `taskflow_test_…`
database and delete it afterwards; your own tasks are not touched.

## Production build

`npm run build` in `frontend` type-checks the code and writes static files to `frontend/dist`.
To host it, serve those files with a fallback to `index.html` and forward `/api` to the backend.
`npm run preview` serves the build locally.

## Troubleshooting

- **Could not reach MongoDB:** start the MongoDB service and check `MONGODB_URI`.
- **Port already in use:** change `PORT` in `backend/.env` and `API_PROXY_TARGET` in `frontend/.env`.
- **The page says it can't reach the server:** check that the backend terminal is still running.
