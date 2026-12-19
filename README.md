# PollOrbit - Modern Live Public Polling Platform

A full-stack, secure, and interactive polling platform built with **Java 21**, **Spring Boot 3.3.5**, **React 19**, **Next.js 15**, **TypeScript**, **PostgreSQL**, **Redis**, and **Auth0**.

## Architecture Overview

| Layer | Technology |
|-------|------------|
| **Backend** | Java 21, Spring Boot 3.3.5, Spring Data JPA, Spring Security (OAuth2 Resource Server), Spring WebSocket (STOMP), Flyway, Redis |
| **Frontend** | React 19, Next.js 15 (App Router), TypeScript, Tailwind CSS 3.4, Three.js/React Three Fiber, Framer Motion |
| **Authentication** | Auth0 (SPA + API) |
| **Database** | PostgreSQL 16 (with Flyway migrations) |
| **Caching** | Redis |
| **Real-time** | WebSocket (STOMP over SockJS) |
| **Infrastructure** | Docker, Docker Compose, GitHub Actions, Render (backend), GitHub Pages (frontend) |

## Project Structure

```
pollOrbit/
├── backend/                 # Spring Boot modular monolith
│   ├── src/main/java/com/polling/platform/
│   │   ├── config/          # OpenAPI, Redis, Security, WebSocket configs
│   │   ├── controller/      # REST controllers (Poll, Vote, User, Admin, Analytics, Location)
│   │   ├── dto/             # Data Transfer Objects
│   │   ├── entity/          # JPA entities (Poll, Vote, User, Location, etc.)
│   │   ├── repository/      # Spring Data repositories
│   │   ├── service/         # Business logic services
│   │   ├── scheduler/       # Poll activation/expiry scheduler
│   │   └── websocket/       # STOMP WebSocket handlers
│   ├── src/main/resources/
│   │   ├── application.yml           # Base configuration
│   │   ├── application-docker.yml    # Docker profile
│   │   ├── application-test.yml      # Test profile
│   │   └── db/migration/             # Flyway SQL migrations (V1-V15)
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                # Next.js 15 App Router
│   ├── app/                 # App Router pages & layouts
│   ├── components/          # Reusable React components
│   ├── lib/                 # Utilities, API clients, Auth0 config
│   ├── public/              # Static assets
│   ├── Dockerfile
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
├── app-test/                # Playwright test suite
│   ├── ui.spec.ts           # UI automation tests
│   ├── api.spec.ts          # API health & endpoint tests
│   ├── poll-flow.spec.ts    # Explore-to-detail navigation test
│   └── playwright.config.ts
├── docker-compose.yml       # Local development stack
├── .env.example             # Environment template
├── DEPLOYMENT.md            # Production deployment guide
├── PROMPT.md                # Original requirements document
└── README.md                # This file
```

## Features Implemented

### Poll Management
- ✅ Create polls with multiple choice options
- ✅ Save as draft, publish immediately, or schedule for later
- ✅ Preview before publishing
- ✅ Validate start/end dates
- ✅ Prevent modification after voting begins
- ✅ Close polls early with audit trail
- ✅ Poll statuses: DRAFT, UPCOMING, LIVE, ENDED, CLOSED

### Real-time Voting (STOMP/WebSocket)
- ✅ Live vote updates broadcast to all connected clients
- ✅ Progress bars, percentages, and charts update in real-time
- ✅ Duplicate voting prevention (DB unique constraint)
- ✅ Server-side timestamps & transactional vote recording
- ✅ Broadcast only after successful DB commit

### Poll Lifecycle & Countdown
- ✅ Per-second countdown timer (client + server sync)
- ✅ Automatic status transitions (UPCOMING → LIVE → ENDED)
- ✅ Scheduled poll activation via Spring `@Scheduled`
- ✅ Voting disabled after expiry, results preserved
- ✅ UTC storage, local timezone display

### Search & Discovery
- ✅ Full-text search: title, question, description, keywords
- ✅ Filter by category, status, location (Country → State → District)
- ✅ Sort: newest, most votes, ending soon, most popular
- ✅ Pagination support

### Location-Based Filtering (India)
- ✅ Cascading filters: Country → State → District
- ✅ 36 States/UTs + 790 Districts seeded via Flyway
- ✅ Location statistics & participation analytics
- ✅ Optional consent-based location detection

### Poll Detail Page
- ✅ Full question, description, creator info, dates
- ✅ Live results with percentage breakdown
- ✅ Location-wise voting statistics
- ✅ Share/copy URL + social media sharing
- ✅ Post-vote result display with vote confirmation

### Analytics & Visualizations
- ✅ Interactive charts (Three.js/React Three Fiber)
- ✅ Admin dashboard with platform stats
- ✅ Poll-level analytics (vote totals, participation)

### Authentication & Authorization
- ✅ Auth0 SPA + API integration
- ✅ JWT validation (RS256) via Spring Security
- ✅ Role-based access (USER, ADMIN)
- ✅ User profile sync on first login

## API Endpoints

### Public (No Auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/actuator/health` | Health check |
| GET | `/swagger-ui.html` | Swagger UI |
| GET | `/v3/api-docs` | OpenAPI spec |
| GET | `/api/polls/public` | Paginated public polls |
| GET | `/api/polls/{id}` | Poll detail |
| GET | `/api/analytics/poll/{id}` | Poll results |
| GET | `/api/locations/countries` | All countries |
| GET | `/api/locations/states?countryId={id}` | States by country |
| GET | `/api/locations/districts?stateId={id}` | Districts by state |

### Authenticated (Bearer Token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/polls/my` | Current user's polls |
| POST | `/api/polls` | Create poll |
| PUT | `/api/polls/{id}` | Update poll (if DRAFT) |
| POST | `/api/polls/{id}/publish` | Publish poll |
| POST | `/api/polls/{id}/close` | Close poll early |
| DELETE | `/api/polls/{id}` | Delete poll (if DRAFT) |
| POST | `/api/vote` | Cast vote |
| GET | `/api/user/profile` | Current user profile |
| WS | `/ws` | STOMP WebSocket endpoint |

### Admin (ADMIN role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | All users (paginated) |
| POST | `/api/admin/users/{id}/suspend` | Suspend user |
| GET | `/api/admin/audit-logs` | Audit logs |

## Quick Start (Local Development)

### Prerequisites
- Java 21+
- Node.js 20+
- Docker & Docker Compose
- Auth0 account (for authentication)

### 1. Configure Environment
```bash
# Copy and edit environment template
cp .env.example .env
# Edit .env with your Auth0 credentials
```

### 2. Start with Docker Compose
```bash
docker compose up --build -d
```

### 3. Access Services
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| Health Check | http://localhost:8080/actuator/health |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

### 4. Run Tests
```bash
# Backend tests
cd backend && mvn test

# Frontend/API tests
cd app-test && npm install && npx playwright install
npm run test:api        # API tests
npm run test:ui         # UI tests
npm run test            # All tests
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment to:
- **Frontend**: GitHub Pages (static export via GitHub Actions)
- **Backend**: Render (Docker web service)
- **Database**: Render PostgreSQL

### GitHub Actions Workflow (`.github/workflows/pages.yml`)
- Runs on push to `main` and PRs
- Executes backend tests (`mvn test`)
- Builds static frontend (`npm run build` with `GITHUB_PAGES=true`)
- Deploys to GitHub Pages on `main` branch only

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DB_USERNAME` | Yes | PostgreSQL username |
| `DB_PASSWORD` | Yes | PostgreSQL password |
| `AUTH0_DOMAIN` | Yes | Auth0 tenant domain (e.g., `tenant.us.auth0.com`) |
| `AUTH0_CLIENT_ID` | Yes | Auth0 SPA Client ID |
| `AUTH0_AUDIENCE` | Yes | Auth0 API Identifier (e.g., `https://pollorbit-api`) |
| `NEXT_PUBLIC_API_URL` | Yes (Frontend) | Backend API base URL |
| `FRONTEND_ORIGIN` | Yes (Backend) | Frontend origin for CORS |
| `SPRING_PROFILES_ACTIVE` | Docker/Render | `docker` or `prod` |
| `SPRING_DATASOURCE_URL` | Render | JDBC URL for Render PostgreSQL |

## Database Migrations

Flyway migrations in `backend/src/main/resources/db/migration/`:
- `V1__init_schema.sql` - Core tables (users, polls, options, votes, categories)
- `V2__add_role_to_users.sql` - User roles
- `V3__create_location_tables.sql` - Country, State, District tables
- `V4__add_location_to_polls.sql` - Poll location FKs
- `V5__align_id_columns_with_entities.sql` - ID column alignment
- `V6__seed_sample_data.sql` - Sample data
- `V7__seed_sample_districts.sql` - Sample districts
- `V8__seed_indian_districts.sql` - All 790 Indian districts
- `V9__add_poll_category.sql` - Poll categories
- `V10__add_user_full_name.sql` - User full name
- `V11__add_poll_id_to_polls.sql` - Poll ID column
- `V12__backfill_poll_ids.sql` - Backfill poll IDs
- `V14__reset_application_data.sql` - Reset data
- `V15__enforce_poll_id.sql` - Enforce poll ID constraints

## Performance Optimizations

- **Database**: Proper indexes on poll status, dates, location FKs, user polls
- **Caching**: Redis for location data, poll analytics
- **WebSocket**: STOMP over SockJS with heartbeat
- **Frontend**: Next.js static export, code splitting, optimized images
- **Queries**: Optimized JPQL with fetch joins, pagination

## Security

- JWT validation with JWKS (no client secret needed)
- CORS configured per environment
- Role-based endpoint protection
- Input validation (Bean Validation)
- SQL injection prevention (JPA parameters)
- Rate limiting ready (Redis-backed)

## Tech Stack Versions

| Component | Version |
|-----------|---------|
| Java | 21 |
| Spring Boot | 3.3.5 |
| PostgreSQL | 16 |
| Redis | 7-alpine |
| Flyway | 10.x (via Spring Boot) |
| Node.js | 20 |
| React | 19 |
| Next.js | 15 |
| TypeScript | 5.x |
| Tailwind CSS | 3.4 |
| Three.js | 0.170 |
| Auth0 React SDK | 2.31 |
| Playwright | Latest |

## License

This project is for demonstration purposes.