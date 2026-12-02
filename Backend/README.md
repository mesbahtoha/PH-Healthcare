# PH Healthcare — Backend

Express 5 + TypeScript + Prisma 7 REST API for PH Healthcare.

See the [repository README](../README.md) for full setup instructions, seeded
accounts, feature switches and Vercel deployment steps.

## Quick start

```bash
npm install
cp .env.example .env      # set DATABASE_URL and other secrets
npx prisma migrate deploy
npm run seed              # optional sample accounts and data
npm run dev               # http://localhost:5000
```

## Scripts

| Command | Purpose |
| ------- | ------- |
| `npm run dev` | Local development server with reload |
| `npm run build` | `prisma generate` + `tsup` bundle into `dist/` |
| `npm run vercel-build` | `prisma migrate deploy` + generate + bundle (used by Vercel) |
| `npm run start` | Run the bundled server |
| `npm run seed` | Create/refresh seeded accounts, doctors, schedules, appointments and prescriptions |

## API areas

- `POST /api/v1/auth/*` — register/login/refresh, Google sign-in, password reset
- `GET  /api/v1/doctor/public/*` — public doctor discovery
- `POST /api/v1/doctor/*` — doctor applications, approvals, profile
- `GET/POST/PATCH /api/v1/schedule/*` — doctor schedules
- `GET/POST/PATCH /api/v1/appointment/*` — booking, cancellation, status flow
- `GET  /api/v1/payment/*` — bKash payments
- `GET/POST /api/v1/prescription/*` — prescription PDFs
- `GET  /api/v1/analytics/*` — admin/doctor/patient dashboard data
- `POST /api/v1/seed` — protected sample-data seeding (`x-seed-secret` header)

## Feature switches

| Variable | Default | Effect |
| -------- | ------- | ------ |
| `EMAIL_VERIFICATION_ENABLED` | `false` | When false, registration is auto-verified and login is immediate. |
| `PAYMENTS_ENABLED` | `false` | When false, booking confirms instantly without bKash. |

## Vercel

Deploy this folder as its own Vercel project with **Root Directory = `Backend`**.
`vercel.json` points the serverless entry at `api/index.js`, which imports the
self-contained `dist/index.js` bundle built during deployment.
