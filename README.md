# Event Attendance Tracking App

A simple, production-ready full-stack web application for creating and managing events and tracking participant attendance. Built with React + Tailwind on the frontend and Node.js (Express) + Prisma + PostgreSQL on the backend. JWT-based admin authentication with Admin and Super Admin roles.

## Features
- Participant check-in with email
- Admin dashboard with secure login
- Create/update/delete events, define sessions/days
- Import participants from CSV, export attendance as CSV
- View participants and attendance by event
- Attendance statistics per event/session
- Super Admin management of other admins

## Tech Stack
- Frontend: React (Vite) + TypeScript + TailwindCSS
- Backend: Node.js + Express + TypeScript + Prisma
- Database: PostgreSQL (via Docker)
- Auth: JWT (http-only cookie)
- File Upload: multer and CSV parsing on backend

## Getting Started

### Prerequisites
- Node.js LTS and npm
- Docker (for PostgreSQL)

### 1) Install

```bash
# from project root
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### 2) Run Database (Docker)

```bash
docker compose up -d
```

This starts PostgreSQL at `localhost:5432` with credentials defined in `docker-compose.yml`.

### 3) Configure Environment

Copy env templates and adjust values if needed:

```bash
cp server/.env.example server/.env
```

Ensure `DATABASE_URL` matches docker values.

### 4) Prisma Setup

```bash
cd server
npx prisma generate
# Run initial migration (creates schema)
npx prisma migrate dev --name init
```

### 5) Seed (optional: create a Super Admin)

```bash
npm run seed
```

Default Super Admin created (see `src/seed/superadmin.ts`). Update credentials immediately in production.

### 6) Run Dev Servers

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api

### Production Build

```bash
cd server && npm run build
cd client && npm run build
```

You can serve the built client statically or via a reverse proxy. The server runs on Node.

## App URLs
- `/` Role selection (Participant or Admin)
- `/check-in` Participant check-in
- `/dashboard` Admin login
- `/dashboard/events` Manage events
- `/dashboard/events/:id` Event detail: participants, sessions, attendance, import/export, stats
- `/dashboard/admins` Super Admin only: manage admins

## CSV Format
- Required headers: `name,email`
- Example:

```csv
name,email
Ada Lovelace,ada@example.com
Alan Turing,alan@example.com
```

## Environment

See `server/.env.example` for required variables.

## Security Notes
- Admin auth uses JWT in http-only cookies. Configure `COOKIE_SECURE=true` behind HTTPS.
- Always set a strong `JWT_SECRET` and rotate regularly.
- Use a reverse proxy and TLS in production.

## License
MIT