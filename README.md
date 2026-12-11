<p align="center">
  <img src="docs/banner.svg" alt="TaskFlow: a full-stack MERN task and productivity manager" width="100%">
</p>

<p align="center">
  <a href="https://task-manager-1-w7x5.onrender.com"><img alt="Live Demo" src="https://img.shields.io/badge/Live_Demo-Open_TaskFlow-46E3B7?style=for-the-badge&logo=render&logoColor=white"></a>
</p>

<p align="center">
  <img alt="Node" src="https://img.shields.io/badge/Node-18%2B-339933?logo=node.js&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-0f766e">
  <img alt="License" src="https://img.shields.io/badge/License-MIT-blue">
</p>

# TaskFlow

TaskFlow is a full-stack task and productivity manager built with the **MERN** stack. Users create an account, log in with **JWT authentication**, and manage their own tasks through a clean dashboard. Every task is private to its owner, and every API route that touches data is protected.

## Live demo

**Try it here: [task-manager-1-w7x5.onrender.com](https://task-manager-1-w7x5.onrender.com)**

Create an account with your name, an email and a password of at least 8 characters to get your own private task list. No setup needed.

> Hosted on Render's free tier. If the app has been idle, the first load can take up to a minute while the server wakes up.

## Table of contents
- [Live demo](#live-demo)
- [Preview](#preview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Security](#security)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [License](#license)

## Preview

> The images below are illustrations of the interface. See [Adding real screenshots](#adding-real-screenshots) to replace them with captures from your running app.

<table>
  <tr>
    <td align="center" width="38%"><b>Log in / Register</b><br><img src="docs/preview-login.svg" alt="Login screen"></td>
    <td align="center" width="62%"><b>Dashboard</b><br><img src="docs/preview-dashboard.svg" alt="Task dashboard"></td>
  </tr>
</table>

## Features

**Authentication**
- Register and log in with email and password
- Passwords hashed with bcrypt (12 rounds), never returned by the API
- JWT access tokens with configurable expiry
- Session check on page load and automatic logout when a token expires

**Task management**
- Create, read, update and delete tasks (full CRUD)
- Fields: title, notes, status (`todo`, `in-progress`, `done`), priority (`low`, `medium`, `high`), due date
- Change a task's status straight from the list
- Search by title, filter by status and priority
- Sorted by due date (soonest first; tasks without a due date are listed first), with overdue tasks highlighted

**Productivity at a glance**
- Dashboard stats: total, in progress, done and overdue tasks
- Priority shown as a coloured edge on each task

**Engineering**
- Protected routes on both the API (`protect` middleware) and the client (`ProtectedRoute`)
- Tasks are scoped to the logged-in user, so users can never read or change each other's data
- Central error handling with clear messages for validation, duplicate email, bad ID and expired token
- Responsive layout with visible keyboard focus

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas or local) with Mongoose 8 |
| Backend | Node.js, Express 4, jsonwebtoken, bcryptjs, helmet, cors, morgan |
| Frontend | React 18, Vite 5, React Router 6, Context API |
| Tooling | nodemon, concurrently |

## How it works

### Architecture
The live app runs as two services on Render: the React client as a static site and the Express API as a web service, which talks to MongoDB Atlas.

```mermaid
flowchart LR
    U["Browser"] -->|HTTPS| C["React client<br/>Render Static Site"]
    C -->|"REST /api + JWT"| A["Express API<br/>Render Web Service<br/><small>helmet · cors · JWT protect · error handler</small>"]
    A -->|Mongoose| M[("MongoDB Atlas")]
```

When you run it locally, the Vite dev server (port 5173) takes the client's place and forwards `/api` requests to the API on port 5000.

### Authentication flow
```mermaid
sequenceDiagram
    participant C as React client
    participant S as Express API
    participant D as MongoDB
    C->>S: POST /api/auth/login (email, password)
    S->>D: find user, compare bcrypt hash
    D-->>S: user
    S-->>C: 200 { token, user }
    Note over C: token saved in localStorage
    C->>S: GET /api/tasks (Authorization: Bearer token)
    S->>S: protect middleware verifies JWT
    S->>D: find tasks where user = token owner
    D-->>S: tasks
    S-->>C: 200 { tasks }
```

### Data model
```mermaid
erDiagram
    USER ||--o{ TASK : owns
    USER {
        ObjectId _id
        string name
        string email "unique, lowercase"
        string password "bcrypt hash, hidden"
        date createdAt
    }
    TASK {
        ObjectId _id
        ObjectId user "owner"
        string title "required, max 120"
        string description "max 1000"
        string status "todo, in-progress, done"
        string priority "low, medium, high"
        date dueDate
    }
```

## Project structure
```
Task-Manager/
├── docs/                      README images
├── client/                    React app (Vite)
│   ├── vercel.json            SPA rewrite (only used if hosted on Vercel)
│   └── src/
│       ├── api.js             fetch wrapper that adds the JWT
│       ├── context/           AuthContext (login, register, logout)
│       ├── components/        ProtectedRoute
│       └── pages/             AuthPage, Dashboard
├── server/                    Express API
│   ├── config/db.js           MongoDB connection
│   ├── controllers/           auth and task logic
│   ├── middleware/            auth (JWT) and error handling
│   ├── models/                User, Task
│   ├── routes/                /api/auth, /api/tasks
│   └── server.js              app entry point
├── package.json               root scripts
├── LICENSE
└── README.md
```

## Getting started

You don't need to install anything to use TaskFlow: just open the [live demo](#live-demo). The steps below are for running your own copy on your computer.

**Requirements:** Node.js 18 or newer, and a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works well).

```bash
# 1. Clone
git clone https://github.com/BhargavCodes07/Task-Manager.git
cd Task-Manager

# 2. Install server and client dependencies
npm run install:all

# 3. Create your environment file (see the next section)
cp server/.env.example server/.env        # Windows: copy server\.env.example server\.env

# 4. Start the API and the React app together
npm run dev
```

Then open **http://localhost:5173**, create an account and add your first task. The API runs on `http://localhost:5000`; check it with `http://localhost:5000/api/health`.

### Setting up MongoDB Atlas
1. Create a free cluster, then go to **Security → Database Access** and add a database user (use a simple alphanumeric password).
2. Under **Security → Network Access**, add your IP address. For the Render deployment you need `0.0.0.0/0` (allow access from anywhere), because Render's free services don't have fixed outbound IPs. Keep a strong database password, since this lets any IP attempt a connection.
3. Click **Connect → Drivers** on your cluster and copy the connection string.
4. Put it in `server/.env` as `MONGO_URI`, with `/taskflow` after `.mongodb.net` as the database name.

## Environment variables

Locally, put these in `server/.env` (this file is git-ignored and must never be committed). On Render, add them under your API service's **Environment** tab instead:

| Variable | Required | Description | Example |
|---|---|---|---|
| `PORT` | no | API port. Render sets this automatically, so don't add it there | `5000` |
| `MONGO_URI` | yes | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/taskflow?retryWrites=true&w=majority` |
| `JWT_SECRET` | yes | Long random string used to sign tokens | generate one below |
| `JWT_EXPIRES_IN` | no | Token lifetime | `7d` |
| `CLIENT_URL` | yes in production | Allowed frontend origin(s), comma separated, no trailing slash. Must include your live site or the browser blocks requests (CORS) | `http://localhost:5173,https://task-manager-1-w7x5.onrender.com` |
| `NODE_ENV` | no | Set to `production` on Render so internal error details are hidden from users | `production` |

Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Client:** for the live build, set `VITE_API_URL` on the Render static site to your API service's URL followed by `/api` (for example `https://your-api-service.onrender.com/api`). Vite bakes this value in at build time, so after changing it you must redeploy the static site. Locally you can leave it unset, because Vite proxies `/api` to `localhost:5000`.

### Scripts
| Command | What it does |
|---|---|
| `npm run install:all` | Installs root, server and client dependencies |
| `npm run dev` | Runs the API (nodemon) and the client (Vite) together |
| `npm run build` | Builds the client for production |
| `npm start` | Starts the API with Node |

## API reference

Base URL: your Render API service URL followed by `/api` in production, or `http://localhost:5000/api` locally. The examples below use the local URL. Protected endpoints need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | no | Health check, returns `{ "ok": true }` |
| `POST` | `/auth/register` | no | Create an account |
| `POST` | `/auth/login` | no | Log in |
| `GET` | `/auth/me` | yes | Get the current user |
| `GET` | `/tasks` | yes | List your tasks. Query: `status`, `priority`, `q` |
| `GET` | `/tasks/stats` | yes | Counts: total, in progress, done, overdue |
| `POST` | `/tasks` | yes | Create a task |
| `GET` | `/tasks/:id` | yes | Get one task |
| `PUT` | `/tasks/:id` | yes | Update a task |
| `DELETE` | `/tasks/:id` | yes | Delete a task |

### Examples

**Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"supersecret1"}'
```
```json
{ "token": "eyJhbGciOi...", "user": { "id": "665f...", "name": "Ada", "email": "ada@example.com" } }
```

**Create a task**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Write report","priority":"high","dueDate":"2026-12-20"}'
```
```json
{ "task": { "_id": "665f...", "title": "Write report", "status": "todo", "priority": "high", "dueDate": "2026-12-20T00:00:00.000Z" } }
```

**Stats**
```json
{ "total": 5, "inProgress": 2, "done": 1, "overdue": 1 }
```

**Errors** use a consistent shape and the right HTTP status:
```json
{ "message": "Not authorized, token missing" }
```
| Status | Meaning |
|---|---|
| 400 | Validation failed (for example a missing title) |
| 401 | Missing, invalid or expired token, or wrong credentials |
| 404 | Task not found, it belongs to another user, the ID is invalid, or the route doesn't exist |
| 409 | Email already registered |
| 500 | Unexpected server error (shown as "Server error" when `NODE_ENV=production`) |

## Security
- Passwords are hashed with **bcrypt** and excluded from queries by default.
- **JWT** signed with a secret kept in the environment, with an expiry.
- Every task query includes the owner's ID, which prevents access to other users' data.
- Request bodies are whitelisted field by field, which prevents mass assignment.
- Search input is regex-escaped before it reaches MongoDB.
- `helmet` security headers, a CORS allow-list and a 100 KB body limit.
- Secrets live in `.env`, which is git-ignored. Only `.env.example` is tracked.

**Known trade-off:** the token is kept in `localStorage` for simplicity. For production, consider httpOnly cookies with refresh tokens, plus rate limiting on the auth routes.

## Deployment

TaskFlow is deployed on **[Render](https://render.com)** as two services, with the database on MongoDB Atlas.

**Database: MongoDB Atlas**
- Under Network Access, allow `0.0.0.0/0`. Render's free services don't have fixed outbound IPs, so a single IP won't work.

**API: Render Web Service**
- Root directory `server`, build command `npm install`, start command `npm start`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (the live site, `https://task-manager-1-w7x5.onrender.com`) and `NODE_ENV=production`
- Render provides `PORT` itself

**Client: Render Static Site** ([live](https://task-manager-1-w7x5.onrender.com))
- Root directory `client`, build command `npm install && npm run build`, publish directory `dist`
- Environment variable `VITE_API_URL` = your API service URL ending in `/api`
- Under **Redirects/Rewrites**, add Source `/*`, Destination `/index.html`, Action **Rewrite**, so React Router pages like `/login` work on refresh. (`client/vercel.json` does the same job on Vercel, but Render ignores it.)

**Free tier note:** Render's free web services go to sleep after about 15 minutes without traffic. The first request after that takes up to a minute while the API starts again.

## Troubleshooting

**On the live app (Render)**

| Problem | Fix |
|---|---|
| First login or sign-up hangs for up to a minute | The free API service was asleep. Wait for it to start; later requests are fast. |
| Browser console shows a CORS error | `CLIENT_URL` on the API service doesn't exactly match the site's address (`https://task-manager-1-w7x5.onrender.com`, no trailing slash). Fix it and redeploy the API. |
| Requests go to the wrong address, or "Request failed" on every action | `VITE_API_URL` on the static site is missing or wrong. Set it to the API URL ending in `/api`, then redeploy the static site. |
| "Not Found" when refreshing `/login` or `/register` | The rewrite rule is missing on the static site. Add `/*` → `/index.html` as a Rewrite. |
| API deploy fails with `MongoDB connection failed` | Atlas Network Access doesn't allow `0.0.0.0/0`, or `MONGO_URI` is wrong in the API's Environment tab. |

**Running locally**

| Problem | Fix |
|---|---|
| `Missing MONGO_URI or JWT_SECRET` | The `server/.env` file is missing, misnamed (for example `.env.txt`) or in the wrong folder. It must be exactly `server/.env`, and each line must start with its variable name. |
| `MongoDB connection failed: ECONNREFUSED 127.0.0.1:27017` | `MONGO_URI` is still the local default. Put your Atlas string in `server/.env` and save. |
| `bad auth : authentication failed` | Wrong database username or password. Reset it under Atlas → Database Access. |
| Timeout, or "could not connect to any servers" | Your IP is not allowed. Add it under Atlas → Network Access. |
| Vite shows `http proxy error ... ECONNREFUSED` | The API is not running. Read the `[api]` lines in the terminal for the real error. |
| `Port 5173 is in use` | An old copy is still running. Close it, or use the new port Vite prints. |
| `npm error ENOENT package.json` | Run commands from the project root, the folder that contains `client`, `server` and `package.json`. |

## Adding real screenshots
1. Open the [live app](https://task-manager-1-w7x5.onrender.com) (or a local copy), then capture the login page and the dashboard (on Windows: `Win + Shift + S`).
2. Save them as `docs/login.png` and `docs/dashboard.png`.
3. In this README, change the two `<img src="docs/preview-...svg">` lines to point at the PNG files.

## Roadmap
- [ ] Tags and projects
- [ ] Drag-and-drop board view
- [ ] Reminders and recurring tasks
- [ ] Productivity charts (completed per week)
- [ ] httpOnly cookie auth with refresh tokens
- [ ] Rate limiting on auth routes
- [ ] Automated tests (Jest and Supertest)
- [ ] Docker setup

## Contributing
Fork the repo, create a branch (`git checkout -b feature/my-change`), commit your work and open a pull request.

## License
Released under the [MIT License](LICENSE).

## Author
Built by [BhargavCodes07](https://github.com/BhargavCodes07).
