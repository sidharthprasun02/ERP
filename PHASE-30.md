# Phase 30 · Release checks and mobile layout

## Changes

My profile now displays Sign-in security for every authenticated role that has finished the first-login password change. Staff dashboard shortcuts wrap into two columns on phones. The Fees heading and actions have separate rows at narrow widths.

## Repeatable checks

Run `npm ci` in server and client first. In server run `npm run lint` and `npm test`. In client run `npm run lint`, `node --test tests/*.test.js` and `npm run build` with VITE_API_URL pointing to the intended backend API.

The journeys suite uses a disposable MongoDB instance. For each role it signs in through the HTTP API, checks the dashboard, an allowed resource, a restricted resource, inbox and session status, refreshes credentials and signs out. It verifies both access tokens stop working. These are API tests.

| Role | Allowed | Denied |
| --- | --- | --- |
| Super admin | Settings | Personal student documents |
| Admin | Hostel occupancy report | System settings |
| HOD | Lecture register | Finance report |
| Faculty | Invigilation duties | Finance report |
| Student | Job openings | Recruiter contacts |
| Accountant | Finance report | Lecture register |
| Parent | Family links | Finance report |

## Browser review

Start the disposable API with `npm run demo` in server and the Vite client with `npm run dev` in client. Point VITE_API_URL at http://127.0.0.1:4100/api. Use the temporary credentials printed by the demo. The local browser review used a super admin account. Check login, dashboard shortcuts, profile session information, fee controls and the transport activity view. At 360 CSS pixels wide, confirm all four staff shortcuts are visible without horizontal scrolling.

## Production checks

Verify that the production entry script matches the release build, direct page URLs serve the SPA, the API health endpoint reports ready and protected endpoints require sign-in. Only the client, tests and documentation changed after the Phase 29 API release. Production recovery, email delivery and authenticated checks against real accounts remain separate operational checks.
