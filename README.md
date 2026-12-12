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

## Poll creation, discovery, and voting

The poll flow is API-backed; Explore and the poll detail page should show database records, not sample/demo polls:

1. Create a poll while signed in. The backend returns its database `id`; the dashboard reads the signed-in user's polls from `GET /api/polls/my`.
2. Explore reads `GET /api/polls/public?page=0&size=100&sort=createdAt,desc`. The public list includes `LIVE`, `UPCOMING`, and `ENDED` polls. `DRAFT` and `CLOSED` polls are excluded.
3. Opening a poll uses `/poll/?id=<poll-id>` and loads `GET /api/polls/<poll-id>`. The ID and title returned by the API should match the card or dashboard row.
4. Voting on a `LIVE` poll requires authentication and sends `POST /api/vote` with `pollId` and `optionId`. Results come from `GET /api/analytics/poll/<poll-id>`.

If a poll appears in the dashboard but not Explore, compare its ID in `GET /api/polls/my` and `GET /api/polls/public`. If the public response contains it, check that GitHub Pages has deployed the latest frontend. If it is missing, verify the backend deployment and poll status. If the correct ID is in the detail URL but the wrong title appears, verify that `GET /api/polls/<poll-id>` returns the expected record.

The mocked browser regression test for Explore-to-detail navigation is documented in [`app-test/README.md`](./app-test/README.md). Deployment checks and the manual production verification steps are in `DEPLOYMENT.md` (a local, git-ignored guide).
