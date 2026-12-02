# PH Healthcare

A full-stack healthcare management system for online doctor consultations.
Patients find verified doctors, book a same-day slot, join a video consultation,
and receive a digital prescription. Doctors publish schedules and manage
appointments, while admins review doctor applications and monitor the platform.

The repository contains both applications:

| Folder      | Application                  | Stack                                                |
| ----------- | ---------------------------- | ---------------------------------------------------- |
| `Backend/`  | REST API + Vercel functions  | Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL |
| `Frontend/` | Web application              | Next.js 16, React 19, Tailwind CSS 4                 |

## Highlights

- Role-aware dashboards with live charts for admins, doctors and patients.
- Doctor directory with sample portraits.
- Light theme by default; dark theme is implemented and can be enabled later.
- Same-day appointment booking with automatic confirmation.
- Digital prescription creation by doctors and PDF access for patients.
- Doctor application review, approval and rejection workflow.
- Responsive layouts across desktop, tablet and mobile.

---

## Seeded accounts

Run `npm run seed` inside `Backend/` to create these accounts and the sample
doctors, schedules, appointments and prescriptions.

### Super Admin and Admin

| Role        | Email                         | Password      | Notes                                  |
| ----------- | ----------------------------- | ------------- | -------------------------------------- |
| SUPER_ADMIN | `superadmin@phhealthcare.com` | `Admin@12345` | Full access, can manage other admins   |
| ADMIN       | `admin@phhealthcare.com`      | `Admin@12345` | Manages doctors, patients and bookings |

### Doctors

All approved doctors can log in immediately.

| Role   | Email                       | Password       | Name                 | Specialization    |
| ------ | --------------------------- | -------------- | -------------------- | ----------------- |
| DOCTOR | `doctor1@phhealthcare.com`  | `Doctor@12345` | Dr. Ayesha Rahman    | Cardiology        |
| DOCTOR | `doctor2@phhealthcare.com`  | `Doctor@12345` | Dr. Tanvir Ahmed     | Neurology         |
| DOCTOR | `doctor3@phhealthcare.com`  | `Doctor@12345` | Dr. Farhana Islam    | Dermatology       |
| DOCTOR | `doctor4@phhealthcare.com`  | `Doctor@12345` | Dr. Mahmudul Hasan   | Orthopedics       |
| DOCTOR | `doctor5@phhealthcare.com`  | `Doctor@12345` | Dr. Nusrat Jahan     | Pediatrics        |
| DOCTOR | `doctor6@phhealthcare.com`  | `Doctor@12345` | Dr. Imran Kabir      | Internal Medicine |

Application accounts:

| Role           | Email                          | Password       | Status   | Can log in?                       |
| -------------- | ------------------------------ | -------------- | -------- | --------------------------------- |
| DOCTOR         | `pendingdoctor@phhealthcare.com` | `Doctor@12345` | PENDING  | No, until an admin approves       |
| DOCTOR         | `rejecteddoctor@phhealthcare.com`| `Doctor@12345` | REJECTED | No                                |

### Patients

| Role    | Email                          | Password        |
| ------- | ------------------------------ | --------------- |
| PATIENT | `patient@phhealthcare.com`     | `Patient@12345` |
| PATIENT | `patient1@phhealthcare.com`    | `Patient@12345` |
| PATIENT | `patient2@phhealthcare.com`    | `Patient@12345` |
| PATIENT | `patient3@phhealthcare.com`    | `Patient@12345` |
| PATIENT | `patient4@phhealthcare.com`    | `Patient@12345` |
| PATIENT | `patient5@phhealthcare.com`    | `Patient@12345` |

### Accounts created by the local server bootstrap

These are created by `src/server.ts` when you run `npm run dev` (not by
`npm run seed`, and not on Vercel):

| Role        | Email                    | Password            |
| ----------- | ------------------------ | ------------------- |
| SUPER_ADMIN | `superadmin1@gmail.com`  | `Super@admin1`      |
| ADMIN       | `testeradmin@gmail.com`  | `Tester@admin12345` |
| DOCTOR      | `testerdoctor@gmail.com` | `Tester@doctor12345`|

---

## Roles and permissions

| Role        | What the account can do                                                                 |
| ----------- | ---------------------------------------------------------------------------------------- |
| SUPER_ADMIN | Full platform access. Manage admins and super admins, plus everything an admin can do.   |
| ADMIN       | Approve or reject doctor applications, manage doctors and patients, schedules, bookings.  |
| DOCTOR      | Publish daily schedules, view appointments, update visit status, write prescriptions.    |
| PATIENT     | Browse doctors, book a slot, view/cancel appointments, view prescriptions, edit profile. |

Doctor accounts must be approved by an admin before they can log in. Pending and
rejected doctor accounts are intentionally blocked.

---

## Current feature switches

The following features are hidden for now and can be enabled later with
environment variables. No component rewrites are needed.

| Feature                | Backend variable                  | Frontend variable                          | Default |
| ---------------------- | --------------------------------- | ------------------------------------------ | ------- |
| Email OTP verification | `EMAIL_VERIFICATION_ENABLED=false`| `NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED=false` | Off     |
| bKash payments         | `PAYMENTS_ENABLED=false`          | `NEXT_PUBLIC_PAYMENTS_ENABLED=false`       | Off     |
| Google sign-in         | —                                 | `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=false`   | Off     |
| Dark theme             | —                                 | `NEXT_PUBLIC_DARK_MODE_ENABLED=false`      | Off     |

The application currently runs in light mode. Set
`NEXT_PUBLIC_DARK_MODE_ENABLED=true` and redeploy the frontend to show the
theme toggle and enable dark mode.

While email verification is off, new patient accounts are created already
verified and registration signs the user in immediately. While payments are off,
booking confirms the appointment instantly and assigns the next serial number
without a payment step. The OTP and bKash code remains in place, so setting the
flags to `true` restores the original flows.

---

## Local development

### 1. Backend

```bash
cd Backend
npm install

# Create your environment file and set DATABASE_URL
cp .env.example .env

# Apply database migrations
npx prisma migrate deploy

# Create the seeded accounts and sample data
npm run seed

# Start the API on http://localhost:5000
npm run dev
```

PowerShell users can run `Copy-Item .env.example .env` instead of `cp`.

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

The web application starts on <http://localhost:3000>.

If ports are already in use, start the API with a different `PORT` in
`Backend/.env` and point `NEXT_PUBLIC_API_BASE_URL` at the same port. The
frontend can be started with `npm run dev -- -p 3001`.

---

## Environment variables

### Backend

> On Vercel, do not import `NODE_ENV=development` or `PORT` from a local env
> file. Vercel sets `NODE_ENV=production` automatically and manages the port.

| Variable | Purpose |
| -------- | ------- |
| `DATABASE_URL` | PostgreSQL / Neon connection string. Use the pooled string on Vercel. |
| `JWT_ACCESS_SECRET` | Access-token signing key. |
| `JWT_REFRESH_SECRET` | Refresh-token signing key. |
| `JWT_ACCESS_EXPIRES_IN` | Access-token lifetime, for example `1d`. |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime, for example `7d`. |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost. |
| `BACKEND_URL` | Public URL of the API. |
| `FRONTEND_URL` | Public URL of the web application. Used for CORS. |
| `FRONTEND_URLS` | Optional comma-separated list of allowed origins. |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID. |
| `REDIS_USER`, `REDIS_PASSWORD`, `REDIS_HOST`, `REDIS_PORT` | Redis for OTP and password-reset flows. |
| `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_SENDER` | Outgoing email credentials. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | File and prescription uploads. |
| `BKASH_BASE_URL`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `BKASH_APP_KEY`, `BKASH_APP_SECRET` | bKash sandbox credentials. |
| `BKASH_CALLBACK_URL` | Public API callback URL, for example `https://api.example.com/api/v1`. |
| `CRON_SECRET` | Protects the scheduled cleanup endpoint. |
| `SEED_SECRET` | Protects the sample-data seeding endpoint. |
| `EMAIL_VERIFICATION_ENABLED` | Set to `true` to restore OTP email verification. |
| `PAYMENTS_ENABLED` | Set to `true` to restore bKash payments. |

### Frontend

| Variable | Purpose |
| -------- | ------- |
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL, for example `https://api.example.com/api/v1`. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID. |
| `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED` | Set to `true` to show the Google sign-in button. |
| `NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED` | Set to `true` to show OTP verification pages. |
| `NEXT_PUBLIC_PAYMENTS_ENABLED` | Set to `true` to enable bKash payment UI. |
| `NEXT_PUBLIC_DARK_MODE_ENABLED` | Set to `true` to show the theme toggle and enable dark mode. |

> `NEXT_PUBLIC_*` values are embedded at build time. Redeploy the frontend after
> changing any of them.

---

## API overview

Base URL: `http://localhost:5000/api/v1`

- `auth` — register, login, refresh, profile, password management.
- `doctor/public/*` — public doctor discovery and details.
- `doctor/*` — doctor applications, approvals, profile updates.
- `schedule/*` — create, publish and manage daily schedules.
- `appointment/*` — booking, cancellation, status transitions.
- `payment/*` — bKash payment records.
- `prescription/*` — create and fetch prescription PDFs.
- `analytics/*` — admin, doctor and patient dashboard counts.
- `user/*` — patient/admin listings, account status, profile.
- `POST /api/v1/seed` — protected sample-data seeding.

---

## Deploying to Vercel

Create two Vercel projects from the same repository.

### Backend project

1. Vercel → Add New → Project → import this repository.
2. Set **Root Directory** to `Backend`.
3. Framework preset: **Other**.
4. Add the backend environment variables above.
5. Deploy.

`Backend/vercel.json` builds with `npm run vercel-build`, which runs
`prisma migrate deploy`, generates the Prisma client and bundles the API into
`dist/index.js`. Every request is routed through `api/index.js`.

### Frontend project

1. Import the same repository again.
2. Set **Root Directory** to `Frontend`.
3. Framework preset: **Next.js**.
4. Add `NEXT_PUBLIC_API_BASE_URL` pointing at the backend, for example
   `https://your-backend.vercel.app/api/v1`.
5. Add the other `NEXT_PUBLIC_*` variables as needed.
6. Deploy.

### After the first deployment

1. Wait for the backend deployment to finish. Migrations run automatically.
2. Set the backend's `FRONTEND_URL` to the deployed frontend URL and redeploy.
3. Seed the sample accounts and data once:

   ```bash
   curl -X POST https://your-backend.vercel.app/api/v1/seed \
     -H "x-seed-secret: YOUR_SEED_SECRET"
   ```

   You can also run it locally against the production database:

   ```bash
   cd Backend
   DATABASE_URL="<production DATABASE_URL>" npm run seed
   ```

4. Open the frontend and log in with any seeded account listed above.
5. For Google sign-in later, add the frontend domain to the OAuth client's
   Authorized JavaScript origins.
6. For bKash later, set `BKASH_CALLBACK_URL` to
   `https://your-backend.vercel.app/api/v1` and enable the payment flags.

---

## Useful commands

### Backend (`cd Backend`)

```bash
npm run dev             # local development server
npm run build           # Prisma generate + bundle
npm run vercel-build    # migrate + generate + bundle (used by Vercel)
npm run start           # run the built server
npm run seed            # create or refresh sample data
npx prisma migrate dev  # create and apply a migration locally
npx prisma migrate deploy # apply migrations to the configured database
npx prisma studio       # browse the database
```

### Frontend (`cd Frontend`)

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # Biome checks
```

---

## Project structure

```text
PH-Healthcare/
├── Backend/
│   ├── api/index.js            # Vercel function entry
│   ├── prisma/
│   │   ├── schema/             # Prisma models
│   │   └── migrations/
│   ├── public/                 # static output directory for Vercel
│   ├── src/
│   │   ├── app/
│   │   │   ├── module/         # auth, doctor, schedule, appointment, payment, prescription, analytics, user
│   │   │   ├── lib/            # prisma, redis, cloudinary, nodemailer, bKash, cron
│   │   │   ├── middleware/
│   │   │   └── utils/          # seed data and helpers
│   │   ├── app.ts
│   │   ├── index.ts
│   │   └── server.ts
│   └── vercel.json
└── Frontend/
    ├── src/app/                # Next.js routes
    ├── src/api/                # API clients
    ├── src/hooks/              # TanStack Query hooks
    ├── src/components/
    ├── src/lib/features.ts     # feature switches
    └── vercel.json
```

---

## Security notes

- Never commit `.env` or `.env.local`. They are ignored by Git.
- Replace the sample passwords and rotate every secret before using real data.
- Delete the seeded `@phhealthcare.com` accounts before going live.
- Remove `SEED_SECRET` from the deployment after seeding to disable the seeding
  endpoint.
- Use long random values for JWT secrets, `CRON_SECRET` and `SEED_SECRET`.
