# PollOrbit - Modern Live Public Polling Platform

A full-stack, secure, and interactive polling platform built with Java Spring Boot, React/Next.js, and PostgreSQL.

## Architecture
- **Backend:** Java 21, Spring Boot 3.x, PostgreSQL, Flyway, Redis, WebSockets (STOMP).
- **Frontend:** React, Next.js, TypeScript, Tailwind CSS, Three.js/React Three Fiber.
- **Authentication:** Auth0.
- **Infrastructure:** Docker, Docker Compose, GitHub Actions.

## Project Structure
- `backend/`: Spring Boot modular monolith.
- `frontend/`: Next.js web application.

## Set up Auth0 for local development

You do not need a public website or custom domain. The app can use Auth0's hosted login page and return to `http://localhost:3000`.

1. Create a free Auth0 account at [auth0.com/signup](https://auth0.com/signup). The current Free plan includes up to 25,000 monthly active users; check [Auth0 pricing](https://auth0.com/pricing) for current limits.
2. In the Auth0 Dashboard, create an application named `PollOrbit Local` and choose **Single Page Application**. In its Settings, set each of these fields to `http://localhost:3000`:
   - Allowed Callback URLs
   - Allowed Logout URLs
   - Allowed Web Origins
3. In **Applications → APIs**, create an API named `PollOrbit API`, set its Identifier to `https://pollorbit-api`, and select **RS256** as the signing algorithm.
4. In the repository root, copy `.env.example` to `.env` if you have not already created `.env`. Set:
   - `AUTH0_DOMAIN` to the tenant domain shown in Auth0, such as `dev-abc123.us.auth0.com` (hostname only—no `https://` and no trailing slash).
   - `AUTH0_CLIENT_ID` to the Client ID from the `PollOrbit Local` application.
   - `AUTH0_AUDIENCE` to the API Identifier exactly: `https://pollorbit-api`.

   A Single Page Application has no client secret. Do not add one to the frontend or `.env`.
5. Rebuild and start the app as described below. Open `http://localhost:3000` and try **Sign In**. Auth0 redirects back to localhost; no live website is needed.

## Run with Docker Compose

In PowerShell, from the repository root, copy the example environment file if you do not already have a local `.env`:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, and `AUTH0_AUDIENCE` in `.env` to your Auth0 application/API values. The placeholder values let the containers start, but Auth0 login and authenticated features will not work until replaced.

Build and start PostgreSQL, the Spring Boot backend, and the Next.js frontend:

```powershell
docker compose up --build -d
```

Open the frontend at `http://localhost:3000`; the backend is at `http://localhost:8080`.

Useful commands:

```powershell
docker compose ps
docker compose logs -f
docker compose down
```

PostgreSQL data persists in the `postgres_data` volume when containers are stopped. Use `docker compose down -v` only when you intentionally want to delete that database data.

## Deploy the frontend to GitHub Pages

The Pages workflow builds a static frontend at `https://kumarniket.github.io/pollOrbit/` and runs the backend tests on pushes and pull requests to `main`. GitHub Pages does not run the Spring API or PostgreSQL; host those separately (for example, on Render).

1. Create a **public** GitHub repository named exactly `pollOrbit` under `kumarniket`. The repository name becomes the `/pollOrbit/` path; the portfolio site remains at the root URL.
2. Push this project to the repository's `main` branch.
3. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
4. In **Settings → Secrets and variables → Actions → Variables**, add:
   - `NEXT_PUBLIC_API_URL`: your Render backend's HTTPS origin, with no trailing slash.
   - `NEXT_PUBLIC_AUTH0_DOMAIN`: your Auth0 tenant domain, without `https://`.
   - `NEXT_PUBLIC_AUTH0_CLIENT_ID`: the Client ID for the Auth0 Single Page Application.
   - `NEXT_PUBLIC_AUTH0_AUDIENCE`: the API Identifier configured in Auth0.

   These frontend values are included in the public static site; do not put a client secret here. `.env` is ignored and must not be pushed.
5. Add the Pages URLs to the Auth0 application's allowed URLs:
   - Callback URL: `https://kumarniket.github.io/pollOrbit/`
   - Logout URL: `https://kumarniket.github.io/pollOrbit/`
   - Web Origin and Allowed Origin (CORS): `https://kumarniket.github.io` (origins do not include paths)
6. Connect the same repository to Render and create a Docker web service using `backend/` as its root directory. Set `SPRING_PROFILES_ACTIVE=docker`, `FRONTEND_ORIGIN=https://kumarniket.github.io`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `DB_USERNAME`, `DB_PASSWORD`, and `SPRING_DATASOURCE_URL` using the Render PostgreSQL connection details. Render supplies `PORT`, which the Docker profile uses automatically.

The workflow at `.github/workflows/pages.yml` builds the frontend with the `/pollOrbit` base path, exports static files, and deploys them after tests pass. Each push to `main` triggers a new deployment.
