Ride-Service
============
sudo service postgresql start
sudo -i -u postgres psql
CREATE DATABASE ridehailing_rides; (us \l to see which dbs exist)
\c ridehailing_rides



Overview
--------
Node.js/Express microservice handling ride requests and captain actions. Uses PostgreSQL for persistence. AuthN/AuthZ delegated to User-Service. Fare estimates computed via Geoapify Route Matrix API.

Key Endpoints
-------------
- Customer (role: customer)
  - POST `/customer/request` body: `{ src: { lon, lat }, dest: { lon, lat } }` returns created ride with fare estimate
  - GET `/customer/rides` list rides for the authenticated customer
- Captain (role: captain)
  - GET `/captain/available` list rides with status `requested`
  - POST `/captain/:id/accept` accept a ride (transitions to `accepted`)

Environment Variables
---------------------
- PORT: default 4002
- DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME or DATABASE_URL
- USER_SERVICE_URL: base URL of User-Service (e.g., http://localhost:4001)
- USER_SERVICE_VERIFY_PATH: default `/auth/verify` (returns `{ success, user: { id, role, firstName, lastName, phone } }`)
- GEOAPIFY_API_KEY: required for fare estimation
- ALLOWED_ORIGINS: CORS origins (comma-separated)

Local Development
-----------------
1. Install deps: `npm install`
2. Start Postgres and service via Docker Compose: `docker compose up --build`
3. Apply schema (compose will run Postgres; you can psql and run `src/database/schema.sql`)
4. Run in dev: `npm run dev`

Database Schema
---------------
See `src/database/schema.sql`. Main table `rides` tracks request data, distance/duration, fare estimate, status lifecycle.

Security
--------
Ride-Service validates bearer tokens by calling User-Service verify endpoint and enforces role-based access per route.

Notes
-----
- Keep User-Service deployed and reachable. Configure `USER_SERVICE_URL` accordingly.
- Geoapify requires coordinates as `[lon, lat]`. Fare estimation uses a simple policy and can be tuned.
