# PH Healthcare — Backend

Express 5 + TypeScript + Prisma 7 REST API for the PH Healthcare demo.

See the [repository README](../README.md) for the full setup, demo accounts,
seeding and Vercel deployment instructions.

## Quick start

```bash
npm install
cp .env.example .env      # set DATABASE_URL
npx prisma migrate deploy
npm run seed              # optional demo data
npm run dev               # http://localhost:5000
```

## Scripts

| Command | Purpose |
| ------- | ------- |
| `npm run dev` | Local development server with reload |
| `npm run build` | `prisma generate` + `tsup` bundle into `dist/` |
| `npm run vercel-build` | `prisma migrate deploy` + generate + bundle (used by Vercel) |
| `npm run start` | Run the bundled server |
| `npm run seed` | Create/refresh idempotent demo users, doctors, schedules, appointments and payments |

## API areas

- `POST /api/v1/auth/*` — register/login/refresh, Google sign-in, password reset
- `GET  /api/v1/doctor/public/*` — public doctor discovery
- `POST /api/v1/doctor/*` — doctor applications, approvals, profile
- `GET/POST/PATCH /api/v1/schedule/*` — doctor schedules
- `GET/POST/PATCH /api/v1/appointment/*` — booking, cancellation, status flow
- `GET  /api/v1/payment/*` — bKash payments
- `GET/POST /api/v1/prescription/*` — prescription PDFs
- `GET  /api/v1/analytics/*` — admin/doctor/patient dashboards
- `POST /api/v1/demo/seed` — protected demo seeding (`x-demo-seed-secret`)

## Vercel

Deploy this folder as its own Vercel project with **Root Directory = `Backend`**.
`vercel.json` points the serverless entry at `api/index.js`, which imports the
self-contained `dist/index.js` bundle built during deployment.
