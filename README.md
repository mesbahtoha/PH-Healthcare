# PH Healthcare — Full Stack HMS Demo

A healthcare management system for online doctor consultations: patients browse
verified doctors, book a same-day slot, pay with bKash, and receive digital
prescriptions. Doctors manage schedules and appointments, and admins review
doctor applications and monitor platform activity.

This repository contains **both** apps:

| Folder      | App                        | Stack                                              |
| ----------- | -------------------------- | -------------------------------------------------- |
| `Backend/`  | REST API + serverless fn   | Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL |
| `Frontend/` | Web app                    | Next.js 16 (App Router), React 19, Tailwind CSS 4  |

> **Demo data is included.** The seeded accounts below are for showcasing only.
> Change every password before you use this with real data.

---

## Demo login credentials

| Role        | Email                         | Password       |
| ----------- | ----------------------------- | -------------- |
| Super Admin | `superadmin@phhealthcare.com` | `Admin@12345`  |
| Admin       | `admin@phhealthcare.com`      | `Admin@12345`  |
| Doctor      | `doctor1@phhealthcare.com`    | `Doctor@12345` |
| Patient     | `patient@phhealthcare.com`    | `Patient@12345` |

Other demo doctors use `doctor2@…` through `doctor6@phhealthcare.com`
(password `Doctor@12345`). Additional demo patients use
`patient1@…` through `patient5@phhealthcare.com` (password `Patient@12345`).

The demo seeder creates:

- 1 super admin, 1 admin
- 6 approved doctors, 1 pending application, 1 rejected application
- 6 patients
- Today + tomorrow schedules for every approved doctor, plus a draft schedule
- Appointments in every status (`PENDING`, `CONFIRMED`, `ONGOING`, `COMPLETED`,
  `CANCELLED`) with matching bKash-style payments (`PAID`, `UNPAID`, `REFUNDED`)

All of it is idempotent: running the seeder again fills in missing records
instead of duplicating them.

---

## Local development

### 1. Backend

```bash
cd Backend
npm install

# Create your env file and set DATABASE_URL to a Postgres/Neon database
cp .env.example .env

# Create the tables (first time) / apply pending migrations
npx prisma migrate deploy

# (optional, recommended) create the demo accounts and appointments
npm run seed

npm run dev
```

The API starts on <http://localhost:5000>. Health check:

```bash
curl http://localhost:5000/
```

> On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`.

### 2. Frontend

```bash
cd Frontend
npm install

# .env.local
# NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
# NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
cp .env.example .env.local

npm run dev
```

The app starts on <http://localhost:3000>.

---

## Deploying to Vercel

Create **two Vercel projects** from the same GitHub repository — one for the
API and one for the web app. Vercel supports monorepos by setting a project's
**Root Directory**.

### 1. Backend project

1. Vercel → **Add New → Project** → import `mesbahtoha/PH-Healthcare`.
2. Set **Root Directory** to `Backend`.
3. Framework preset: **Other** (Vercel reads `Backend/vercel.json`).
4. Add the environment variables below, then **Deploy**.

`Backend/vercel.json` already:

- builds the app with `npm run vercel-build`
  (`prisma migrate deploy && prisma generate && tsup`),
- bundles everything into `dist/index.js` and exposes it through `api/index.js`,
- rewrites every path to the API function,
- schedules the unverified-doctor cleanup cron job.

Required backend environment variables:

| Variable | Notes |
| -------- | ----- |
| `DATABASE_URL` | Postgres/Neon connection string. Use the **pooled** connection string on Vercel. |
| `JWT_ACCESS_SECRET` | Long random string. |
| `JWT_REFRESH_SECRET` | A different long random string. |
| `JWT_ACCESS_EXPIRES_IN` | e.g. `1d` |
| `JWT_REFRESH_EXPIRES_IN` | e.g. `7d` |
| `BCRYPT_SALT_ROUNDS` | e.g. `10` |
| `BACKEND_URL` | `https://<your-backend>.vercel.app` |
| `FRONTEND_URL` | `https://<your-frontend>.vercel.app` (or comma-separated `FRONTEND_URLS`) |
| `GOOGLE_CLIENT_ID` | Optional, for Google sign-in. |
| `REDIS_USER`, `REDIS_PASSWORD`, `REDIS_HOST`, `REDIS_PORT` | Needed for OTP registration and password reset. |
| `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_SENDER` | Needed for verification/welcome emails. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Needed for uploads and prescription PDFs. |
| `BKASH_BASE_URL`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `BKASH_APP_KEY`, `BKASH_APP_SECRET` | bKash sandbox credentials. |
| `BKASH_CALLBACK_URL` | `https://<your-backend>.vercel.app/api/v1` |
| `CRON_SECRET` | Random string. Vercel sends it automatically to the cron route. |
| `DEMO_SEED_SECRET` | Random string that unlocks the demo seeding endpoint. |

### 2. Frontend project

1. Vercel → **Add New → Project** → import the same repository again.
2. Set **Root Directory** to `Frontend`.
3. Framework preset: **Next.js** (auto-detected).
4. Add:

| Variable | Value |
| -------- | ----- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://<your-backend>.vercel.app/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Same Google client ID as the backend (optional). |

5. Deploy.

`NEXT_PUBLIC_*` values are baked in at build time, so **redeploy the frontend
after changing `NEXT_PUBLIC_API_BASE_URL`**.

### 3. After the first deploy (important order)

1. **Wait for the backend build to finish.** It runs `prisma migrate deploy`
   automatically, so the production database gets every table.
2. **Point the backend at the frontend domain.** Set `FRONTEND_URL` (or
   `FRONTEND_URLS`) to the deployed frontend URL and redeploy the backend.
   CORS and the bKash redirect use this value.
3. **Seed the demo data** (one time):

   ```bash
   curl -X POST https://<your-backend>.vercel.app/api/v1/demo/seed \
     -H "x-demo-seed-secret: <your DEMO_SEED_SECRET>"
   ```

   You can also run it locally against the production database:

   ```bash
   cd Backend
   DATABASE_URL="<production DATABASE_URL>" npm run seed
   ```

   The endpoint is disabled unless `DEMO_SEED_SECRET` is set, and it requires
   the matching header. After seeding you can remove the env var and redeploy
   to disable the endpoint completely.
4. **Check the API**:

   ```bash
   curl https://<your-backend>.vercel.app/
   ```

5. **Log in** on the frontend with one of the demo accounts above.
6. **Google sign-in (optional):** in Google Cloud Console → OAuth client, add
   your frontend domain (and `http://localhost:3000`) under *Authorized
   JavaScript origins*. The backend only needs the matching `GOOGLE_CLIENT_ID`.
7. **bKash (optional):** set `BKASH_CALLBACK_URL` to
   `https://<your-backend>.vercel.app/api/v1` in the bKash sandbox dashboard.
8. **Cron:** `vercel.json` schedules the cleanup job daily at 00:00 UTC. Vercel
   adds `Authorization: Bearer <CRON_SECRET>` automatically.

> Vercel sets `NODE_ENV=production` for deployments automatically. The backend
> then issues `Secure; SameSite=None` auth cookies, which is what lets the
> frontend and backend work on different `*.vercel.app` domains.

---

## Useful commands

### Backend (`cd Backend`)

```bash
npm run dev            # local dev server (tsx watch)
npm run build          # prisma generate + tsup bundle
npm run start          # run the built server
npm run seed           # create/refresh demo data
npx prisma migrate dev # create + apply a migration locally
npx prisma migrate deploy # apply migrations to the target DATABASE_URL
npx prisma studio      # browse the database
```

### Frontend (`cd Frontend`)

```bash
npm run dev     # Next.js dev server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # Biome checks
```

---

## Project structure

```
PH-Healthcare/
├── Backend/
│   ├── api/index.js            # Vercel function entry → dist/index.js
│   ├── prisma/
│   │   ├── schema/             # split Prisma schema
│   │   └── migrations/
│   ├── public/                 # static output dir required by vercel.json
│   ├── src/
│   │   ├── app/
│   │   │   ├── module/         # auth, doctor, patient, schedule, appointment, payment, prescription, analytics, user
│   │   │   ├── lib/            # prisma, redis, cloudinary, nodemailer, bKash, cron
│   │   │   ├── middleware/
│   │   │   └── utils/demo-seed.ts
│   │   ├── app.ts              # express app
│   │   ├── index.ts            # Vercel/serverless export
│   │   └── server.ts           # long-running server bootstrap
│   └── vercel.json
└── Frontend/
    ├── src/app/                # Next.js App Router pages
    ├── src/api/                # API client functions
    ├── src/hooks/              # TanStack Query hooks
    ├── src/components/
    └── vercel.json
```

---

## Security notes

- Never commit `.env` / `.env.local`. They are git-ignored. `Backend/.env.example`
  contains placeholders only.
- Rotate the JWT secrets, database password, Redis password, SMTP app password,
  Cloudinary keys and bKash keys before using real data.
- The demo seeder only creates `@phhealthcare.com` accounts; delete them before
  going to production.
- The original standalone Frontend Git history was preserved locally as
  `Frontend/.git-local-backup/` when it was folded into this monorepo. It is
  git-ignored and safe to delete.
