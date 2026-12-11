# TaskFlow

A full-stack task and productivity manager built with the MERN stack (MongoDB, Express, React, Node).

## Features
- Register / login with JWT authentication (bcrypt-hashed passwords)
- Protected API routes and protected React routes
- Task CRUD: title, description, status, priority, due date
- Search, filter by status and priority, sorted by due date
- Dashboard stats: total, in progress, done, overdue
- Every task is scoped to its owner, so users never see each other's data
- Security basics: helmet, CORS allow-list, field whitelisting, centralized error handling

## Project structure
```
taskflow/
├── server/   Express API (models, controllers, routes, middleware)
└── client/   React app (Vite, React Router, context-based auth)
```

## Getting started
Requirements: Node 18+ and a MongoDB instance (local or MongoDB Atlas).

```bash
git clone <your-repo-url> && cd taskflow
npm run install:all
cp server/.env.example server/.env     # then edit MONGO_URI and JWT_SECRET
npm run dev
```
- API: http://localhost:5000
- App: http://localhost:5173 (Vite proxies `/api` to the API)

Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | no | Create account, returns `{ token, user }` |
| POST | `/api/auth/login` | no | Log in, returns `{ token, user }` |
| GET | `/api/auth/me` | yes | Current user |
| GET | `/api/tasks?status=&priority=&q=` | yes | List own tasks |
| GET | `/api/tasks/stats` | yes | Counts by status plus overdue |
| POST | `/api/tasks` | yes | Create task |
| GET | `/api/tasks/:id` | yes | Get one task |
| PUT | `/api/tasks/:id` | yes | Update task |
| DELETE | `/api/tasks/:id` | yes | Delete task |

Send the token as `Authorization: Bearer <token>`.

## Deployment notes
- Set `CLIENT_URL` on the server to your deployed frontend origin.
- Set `VITE_API_URL` in the client build to your deployed API URL (for example `https://api.example.com/api`).
- Never commit `.env` files. Only `.env.example` is tracked.

## Ideas for next steps
Task tags, drag-and-drop board, refresh tokens with httpOnly cookies, tests (Jest + Supertest), Docker.

## License
MIT
