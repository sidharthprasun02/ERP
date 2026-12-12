# Campus OS

Use Node.js 22.16+ and npm. Install with npm ci in each of backend and frontend. Run npm test in backend and npm run build in frontend after setting the API URL.

## Local preview

1. Run npm run demo inside backend. The process listens on 127.0.0.1 port 8081 and prints a new temporary password for student_demo, faculty_demo and admin_demo. All demo data disappears on restart.
2. In frontend/.env.development.local set VITE_API_URL=http://127.0.0.1:8081 and VITE_DEMO=true on separate lines. This file is ignored by Git.
3. Run npm run dev inside frontend. Open http://127.0.0.1:5173/login and choose the matching role. Replace any autofilled values.
4. For persistent local development, switch the URL to http://127.0.0.1:8080 and remove VITE_DEMO. Restart Vite. Configure backend/.env using .env.example with a private random JWT key of at least 32 characters, a MongoDB URI and allowed browser origins. Run npm start in backend. Never commit .env files.

## Publish from the repository

1. Commit the source, lockfiles, render.yaml and frontend/vercel.json to a repository accessible to both hosts. Keep credentials out of Git.
2. Create a [MongoDB Atlas cluster](https://www.mongodb.com/docs/atlas/connect-to-cluster/) and a dedicated database user with readWrite only on campus_os. Copy the driver URI, include /campus_os before the query string and percent-encode reserved characters in credentials.
3. Create a [Render Blueprint](https://render.com/docs/blueprint-spec) from render.yaml at the repository root. Set MONGO_URL to the private URI. Set CLIENT_ORIGIN to the intended Vercel origin including https and no trailing slash. Update it after Vercel assigns a domain if needed. Render generates the signing key. The service runs npm start and uses Render's PORT.
4. In the Render service's Connect menu find the [outbound addresses](https://render.com/docs/outbound-ip-addresses). Add the service's outbound ranges to Atlas Network Access. Redeploy if the first connection timed out. Confirm GET /health on the assigned API URL returns HTTP 200 and ready true.
5. Import the repo on [Vercel](https://vercel.com/docs/frameworks/frontend/vite) with Root Directory frontend and framework Vite. Set VITE_API_URL to the actual HTTPS Render service origin without a trailing slash, then deploy. Never put secrets in VITE variables. Leave VITE_DEMO unset. Redeploy after API URL changes. Check CLIENT_ORIGIN on Render matches the final site origin exactly. Use a comma-separated allowlist for additional trusted origins.
6. Register a student via /signup. To establish the first administrator, verify the account identity and exact document ID in Atlas Data Explorer, then edit only that user's role field to admin. Sign out and sign in using Admin. In People, verify each faculty account before changing its role. Existing users without a role default to student. There are no default production passwords.
7. Check refresh on /dashboard, publish a test notice as faculty, and verify a student can see it but cannot publish or access People. Verify newly created records survive a backend restart.

## Scope

MongoDB stores accounts, roles and notices. The academic, library, exam, fees, housing, travel and campus life modules display sample content. Do not use them to collect payments or manage official records. Public registration is open to anyone as a student. Restrict registration to verified campus members before posting private information. Sessions last eight hours. Sign out clears the browser tab's session. Role changes apply on the next API request. Refresh to update navigation. Rate limiting is per API process.
