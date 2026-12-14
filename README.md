# Campus OS

[Open the portal](https://campus-os-erp-gamma.vercel.app/) · [Check API health](https://campus-os-erp-api.onrender.com/health) · [Deployment guide](DEPLOYMENT.md)

College ERP built with React 18, Vite, Tailwind, React Router, React Hook Form, Zod, Axios, Lucide and Recharts. The Express API uses Mongoose and a MongoDB replica set. The active applications are **client/** and **server/**. The older frontend/ and backend/ directories are archived prototypes.

## Local demo

Install Node 22.16+ with npm. In two terminals at the repository root run the following commands.

```sh
cd server
npm ci
npm run demo
```

```sh
cd client
npm ci
npm run dev
```

Open http://127.0.0.1:5174. The demo API listens on port 4100. If overriding DEMO_PORT, match VITE_API_URL in client/.env.development.local, including /api. The first launch downloads a MongoDB binary and creates a temporary replica set. Passwords appear once in the server terminal. Most accounts require a password change. Stopping the demo discards the database. See [sample workflows](PHASE-4.md).

## Persistent installation

Copy each .env.example to .env in its own directory. Keep these files private.

| Variable | Location | Value |
|---|---|---|
| MONGODB_URI | server | Atlas driver URI including the database name, or a local replica set URI |
| JWT_SECRET | server | Private random string of at least 32 characters |
| CLIENT_ORIGIN | server | Exact frontend origin without a trailing slash, HTTPS in production |
| NODE_ENV | server | development locally, production on Render |
| PORT | server | 4100 locally, assigned by Render |
| VITE_API_URL | client | Public API base ending in /api, provided at build time |

Run `npm run bootstrap -- you@example.edu` once from server in a private local terminal with access to the empty database. Change the generated password on first use. For a development database only, `npm run seed` creates sample users and the catalog. Run `npm start` in server and `npm run dev` in client. Use the same loopback hostname throughout local development.

## Deploy

1. Create an Atlas M0 replica set and a database user with readWrite on campus_os. Allow only the required Render outbound ranges and any temporary setup IP. Remove setup access afterwards.
2. Create the Render free web service using render.yaml or select server as the root, `npm ci --omit=dev` as build and `npm start` as start command. Set the server variables above and /health as the health check. If the Vercel domain is pending, use a closed temporary origin such as https://pending.invalid.
3. Import the repository on Vercel, choose client, Vite, `npm run build`, dist and the Render URL with /api as VITE_API_URL. Update Render CLIENT_ORIGIN to the exact stable Vercel origin and redeploy. Check that /health returns ready and the portal opens after a refresh. See [deployment details](DEPLOYMENT.md).
4. For updates, check the same Git SHA on both hosts. Render services connected through a public repository URL may need a manual deploy. Check plan eligibility before institutional use. A sleeping service can delay first access. No keep-alive service is required.

Access tokens stay in memory for 15 minutes. Refresh uses a seven-day HTTP-only cookie with Secure and SameSite=None in production. Cross-site cookie blocking may require a new login. For recovery, request a reset in the portal. After identity verification, an operator with database access can run `node seed/reset.js you@example.edu` in server within an hour and privately deliver the 15-minute link. No automated mail service is configured.

## Permissions

| Role | Registry | Teaching | Assignments and notices | Fees | Audit |
|---|---|---|---|---|---|
| Super Admin | Manage including staff and HODs | Manage | Manage | Manage | Read |
| Office Admin | Manage students, faculty and catalog | Read | Read coursework, manage notices | Manage | Read |
| HOD | Department faculty and courses | Read department, schedule classes | Read coursework, publish department notices | — | — |
| Faculty | Assigned courses | Enter attendance and marks | Post and review assigned work, publish course notices | — | — |
| Student | Own enrollment | Own results and schedule | Submit once, read targeted notices | Own receipts | — |
| Accountant | — | — | Read targeted notices | Manage | — |

All roles can view their dashboard and profile. See [central permissions](server/config/permissions.js). Start by creating a department and program, assigning faculty and students, enrolling students and matching the course program, batch, semester and section. [Academic policy](PHASE-3.md) covers grade bands and attendance.

## API reference

All application paths below start with /api. Send JSON and an exact allowed Origin for mutations. Authenticated requests use a bearer access token. Responses contain success and data or error.message.

| Method | Paths |
|---|---|
| POST | /auth/login, /auth/logout, /auth/refresh, /auth/change-password, /auth/forgot-password, /auth/reset-password |
| GET | /auth/me, /profile, /dashboard, /settings, /audit |
| GET, POST | /users, /departments, /programs, /courses, /enrollments, /timetable, /attendance, /marks, /assignments, /notices, /fees |
| PATCH, DELETE | /users/:id, /departments/:id, /programs/:id, /courses/:id, /enrollments/:id, /timetable/:id |
| GET | /attendance/mine, /attendance/history, /marks/mine, /submissions?assignment=ID |
| POST | /users/:id/restore, /assignments/:id/submit, /fees/:id/payments |
| PATCH | /submissions/:id/review |
| DELETE | /notices/:id, /assignments/:id, /fees/:id |

Lists use page, size, q, sort, order and resource-specific filters. Amounts use integer paise. Deadlines use India time. Assignment scores remain separate from exam marks. Payments are manual and invoices with payments cannot be deleted. The audit log covers domain changes from this release onward.

## Checks and future work

Run `npm run lint` in each application, `npm test` in server and `npm run build` in client with VITE_API_URL set. Tests use a disposable database. Before using real student data, review dependency advisories, institutional privacy requirements, backup and recovery procedures and load limits. Future work includes payment reversals, assignment attachments, email delivery and browser regression tests.
