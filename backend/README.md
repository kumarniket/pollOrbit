# PollOrbit Backend

Spring Boot 3.3.5 backend for the PollOrbit polling platform.

## Tech Stack

- **Language**: Java 21
- **Framework**: Spring Boot 3.3.5
- **Database**: PostgreSQL 16 (Flyway migrations)
- **Caching**: Redis 7
- **Security**: Spring Security (OAuth2 Resource Server, JWT)
- **Real-time**: Spring WebSocket (STOMP over SockJS)
- **API Docs**: SpringDoc OpenAPI 2.6 (Swagger UI)
- **Build**: Maven 3.9+
- **Container**: Docker (multi-stage)

## Project Structure

```
backend/
├── src/main/java/com/polling/platform/
│   ├── PollOrbitApplication.java          # Main entry point (@EnableScheduling)
│   ├── config/
│   │   ├── OpenApiConfig.java             # OpenAPI/Swagger configuration
│   │   ├── RedisConfig.java               # Redis cache configuration
│   │   ├── SecurityConfig.java            # Spring Security (JWT, CORS, roles)
│   │   ├── WebSocketConfig.java           # STOMP/WebSocket configuration
│   │   └── RequestFailureLoggingFilter.java  # Request logging filter
│   ├── controller/
│   │   ├── AdminController.java           # Admin endpoints (stats, users, audit)
│   │   ├── AnalyticsController.java       # Poll analytics/results
│   │   ├── LocationController.java        # Country/State/District lookup
│   │   ├── PollController.java            # Poll CRUD, publish, close, search
│   │   ├── UserController.java            # User profile, my polls
│   │   └── VoteController.java            # Vote submission
│   ├── dto/
│   │   ├── AdminDashboardStats.java
│   │   ├── CurrentUserProfileRequest.java
│   │   ├── PollAnalyticsResponse.java
│   │   ├── PollCreateRequest.java
│   │   ├── PollDetailResponse.java
│   │   ├── PollSearchRequest.java
│   │   ├── UserPollSummary.java
│   │   └── VoteRequest.java
│   ├── entity/
│   │   ├── Country.java
│   │   ├── District.java
│   │   ├── Poll.java
│   │   ├── PollCategory.java
│   │   ├── PollOption.java
│   │   ├── Role.java (enum: USER, ADMIN)
│   │   ├── State.java
│   │   ├── User.java
│   │   └── Vote.java
│   ├── repository/
│   │   ├── CountryRepository.java
│   │   ├── DistrictRepository.java
│   │   ├── PollOptionRepository.java
│   │   ├── PollRepository.java
│   │   ├── PollVoteCount.java (projection)
│   │   ├── StateRepository.java
│   │   ├── UserRepository.java
│   │   └── VoteRepository.java
│   ├── scheduler/
│   │   └── PollScheduler.java             # @Scheduled poll activation/expiry
│   ├── service/
│   │   ├── AdminService.java
│   │   ├── AnalyticsService.java
│   │   ├── LocationService.java
│   │   ├── PollService.java
│   │   ├── UserService.java
│   │   └── VotingService.java
│   └── websocket/
│       └── VoteWebSocketHandler.java      # STOMP message handling
├── src/main/resources/
│   ├── application.yml                    # Base config
│   ├── application-docker.yml             # Docker profile
│   ├── application-test.yml               # Test profile (H2)
│   └── db/migration/                      # Flyway migrations (V1-V15)
├── src/test/java/                         # Unit & integration tests
├── Dockerfile                             # Multi-stage build
├── pom.xml                                # Maven configuration
└── openapi.yaml                           # Exported OpenAPI spec
```

## Key Features

### Poll Management (`PollService`, `PollController`)
- Create, read, update, delete polls (DRAFT only)
- Publish: DRAFT → UPCOMING/LIVE (based on start date)
- Schedule: Set future start/end dates
- Close early: LIVE → CLOSED with audit log
- Search: Full-text + filters (status, category, location)
- Pagination & sorting

### Voting System (`VotingService`, `VoteController`)
- `POST /api/vote` with `{ pollId, optionId }`
- Duplicate prevention: Unique constraint `(poll_id, user_id)`
- Transactional vote recording
- Real-time broadcast via STOMP after commit
- Server-side timestamp validation

### Real-time WebSocket (`WebSocketConfig`, `VoteWebSocketHandler`)
- Endpoint: `/ws` (SockJS fallback)
- STOMP destinations:
  - Client → Server: `/app/poll/{pollId}/vote`
  - Server → Client: `/topic/poll/{pollId}`
- Message payload: `VoteUpdate { pollId, optionId, totalVotes, optionVotes[] }`
- Heartbeat: 30s client, 10s server

### Poll Lifecycle Scheduler (`PollScheduler`)
- Runs every 30 seconds (`@Scheduled(fixedDelay = 30000)`)
- Activates UPCOMING → LIVE when `startAt <= now`
- Expires LIVE → ENDED when `endAt <= now`
- Updates poll status in DB, triggers WebSocket broadcast

### Location Hierarchy (`LocationService`, `LocationController`)
- Country → State → District (India seeded: 36 states, 790 districts)
- Cached in Redis (TTL 1 hour)
- REST endpoints for cascading dropdowns

### Authentication & Authorization (`SecurityConfig`)
- OAuth2 Resource Server (JWT)
- JWKS from `https://${AUTH0_DOMAIN}/.well-known/jwks.json`
- Audience validation: `${AUTH0_AUDIENCE}`
- Roles: `USER` (default), `ADMIN` (from `app_metadata.roles`)
- Method security: `@PreAuthorize("hasRole('ADMIN')")`

### API Documentation
- Swagger UI: `/swagger-ui.html`
- OpenAPI JSON: `/v3/api-docs`
- Bearer token auth in Swagger (Authorize button)

## Configuration

### Profiles
| Profile | File | Use Case |
|---------|------|----------|
| `default` | `application.yml` | Local development |
| `docker` | `application-docker.yml` | Docker Compose |
| `test` | `application-test.yml` | Maven tests (H2) |
| `prod` | (Render env vars) | Production |

### Key Properties
```yaml
# application.yml (base)
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/pollorbit
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate
  flyway:
    enabled: true
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://${AUTH0_DOMAIN}/
          jwk-set-uri: https://${AUTH0_DOMAIN}/.well-known/jwks.json
          audiences: ${AUTH0_AUDIENCE}

app:
  cors:
    allowed-origin: ${FRONTEND_ORIGIN:http://localhost:3000}
```

```yaml
# application-docker.yml
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://postgres:5432/pollorbit}
  flyway:
    clean-disabled: true  # Protect production data

management:
  endpoints:
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      show-details: never
```

### Required Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_USERNAME` | PostgreSQL username | `pollorbit` |
| `DB_PASSWORD` | PostgreSQL password | `pollorbit` |
| `AUTH0_DOMAIN` | Auth0 tenant domain | Required |
| `AUTH0_AUDIENCE` | Auth0 API identifier | Required |
| `FRONTEND_ORIGIN` | CORS allowed origin | `http://localhost:3000` |
| `SPRING_PROFILES_ACTIVE` | Active profile | `docker` |
| `SPRING_DATASOURCE_URL` | JDBC URL (Render) | Docker default |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `SERVER_PORT` | HTTP port | `8080` |

## Database Schema

### Core Tables
- `users` - Auth0-synced users (id, auth0_id, email, name, role, created_at)
- `polls` - Poll metadata (id, poll_id, question, description, status, dates, creator_id, location_ids, category_id)
- `poll_options` - Options per poll (id, poll_id, text, display_order)
- `votes` - Vote records (id, poll_id, option_id, user_id, created_at) **Unique(poll_id, user_id)**
- `poll_categories` - Categories (id, name, slug)
- `countries`, `states`, `districts` - Location hierarchy

### Indexes
- `polls(status, start_at, end_at)` - Scheduler queries
- `polls(creator_id)` - User dashboard
- `polls(country_id, state_id, district_id)` - Location filters
- `votes(poll_id, option_id)` - Analytics aggregation
- `votes(user_id)` - User vote history

## Development

### Prerequisites
- Java 21 (Temurin recommended)
- Maven 3.9+
- PostgreSQL 16 (or Docker)
- Redis 7 (or Docker)

### Run Locally (with Docker Compose)
```bash
# From project root
docker compose up --build -d
# Backend at http://localhost:8080
```

### Run Locally (Manual)
```bash
# Start PostgreSQL & Redis
docker run -d --name postgres -e POSTGRES_DB=pollorbit -e POSTGRES_USER=pollorbit -e POSTGRES_PASSWORD=pollorbit -p 5432:5432 postgres:16-alpine
docker run -d --name redis -p 6379:6379 redis:7-alpine

# Configure .env
cp ../.env.example ../.env
# Edit .env with Auth0 credentials

# Run
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=default
```

### Build JAR
```bash
mvn clean package -DskipTests
# Output: target/poll-orbit-backend-0.0.1-SNAPSHOT.jar
```

### Run JAR
```bash
java -jar target/poll-orbit-backend-0.0.1-SNAPSHOT.jar --spring.profiles.active=docker
```

## Testing

### Unit Tests
```bash
mvn test
```

### Integration Tests (Testcontainers)
```bash
mvn verify -Dspring.profiles.active=test
```

### Test Profile (`application-test.yml`)
- H2 in-memory database
- Flyway disabled
- Redis disabled
- Logging: DEBUG for platform packages

## Docker

### Build
```bash
docker build -t pollorbit-backend .
```

### Run
```bash
docker run -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=docker \
  -e DB_USERNAME=pollorbit \
  -e DB_PASSWORD=pollorbit \
  -e AUTH0_DOMAIN=tenant.auth0.com \
  -e AUTH0_AUDIENCE=https://pollorbit-api \
  -e FRONTEND_ORIGIN=http://localhost:3000 \
  pollorbit-backend
```

### Multi-stage Dockerfile
- **Stage 1**: Maven build (cache dependencies)
- **Stage 2**: Runtime (JRE only, non-root user)
- Health check: `/actuator/health`

## Deployment (Render)

### Render Web Service Settings
| Setting | Value |
|---------|-------|
| Runtime | Docker |
| Root Directory | `backend` |
| Dockerfile Path | `Dockerfile` |
| Health Check Path | `/actuator/health` |
| Auto-Deploy | Yes (main branch) |

### Environment Variables (Render Dashboard)
```env
SPRING_PROFILES_ACTIVE=docker
FRONTEND_ORIGIN=https://kumarniket.github.io
AUTH0_DOMAIN=pollorbit.us.auth0.com
AUTH0_AUDIENCE=https://pollorbit-api
DB_USERNAME=<from Render PG>
DB_PASSWORD=<from Render PG>
SPRING_DATASOURCE_URL=jdbc:postgresql://<internal-host>:5432/<db-name>
```

### Database (Render PostgreSQL)
- Use **Internal Hostname** for JDBC URL
- Same region as web service
- Flyway runs on startup (clean-disabled=true)

## API Reference

### Poll Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/polls/public` | No | Paginated public polls |
| GET | `/api/polls/{id}` | No | Poll detail |
| GET | `/api/polls/my` | Yes | Current user's polls |
| POST | `/api/polls` | Yes | Create poll (DRAFT) |
| PUT | `/api/polls/{id}` | Yes | Update poll (DRAFT only) |
| POST | `/api/polls/{id}/publish` | Yes | Publish poll |
| POST | `/api/polls/{id}/close` | Yes | Close poll early |
| DELETE | `/api/polls/{id}` | Yes | Delete poll (DRAFT only) |

### Vote Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/vote` | Yes | Cast vote |
| GET | `/api/analytics/poll/{id}` | No | Poll results |

### Location Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/locations/countries` | No | All countries |
| GET | `/api/locations/states?countryId={id}` | No | States by country |
| GET | `/api/locations/districts?stateId={id}` | No | Districts by state |

### Admin Endpoints (ADMIN role)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/stats` | ADMIN | Platform statistics |
| GET | `/api/admin/users` | ADMIN | Paginated users |
| POST | `/api/admin/users/{id}/suspend` | ADMIN | Suspend user |
| GET | `/api/admin/audit-logs` | ADMIN | Audit logs |

### Health & Docs
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/actuator/health` | No | Health check |
| GET | `/swagger-ui.html` | No | Swagger UI |
| GET | `/v3/api-docs` | No | OpenAPI spec |

## WebSocket Protocol

### Connect
```
GET /ws/websocket (or /ws for SockJS)
```

### STOMP Frames
```
CONNECT
  accept-version: 1.1,1.0
  heart-beat: 30000,10000

SUBSCRIBE
  destination: /topic/poll/123
  id: sub-1

SEND
  destination: /app/poll/123/vote
  content-type: application/json
  {"optionId": 456}

MESSAGE (server → client)
  destination: /topic/poll/123
  {"pollId": 123, "optionVotes": [{"optionId": 456, "count": 10}], "totalVotes": 25}
```

## Performance Tuning

### Database
- Connection pool: HikariCP (default 10)
- Query optimization: `@EntityGraph` for fetch joins
- Batch inserts: `spring.jpa.properties.hibernate.jdbc.batch_size=20`

### Caching (Redis)
- Locations: 1 hour TTL
- Poll analytics: 5 min TTL (invalidate on vote)
- Session cache: Spring Session (optional)

### WebSocket
- Heartbeat: 30s client / 10s server
- Message broker: Simple in-memory (use Redis for scaling)
- Max message size: 64KB

## Monitoring

### Actuator Endpoints
- `/actuator/health` - Liveness/readiness
- `/actuator/info` - Build info
- `/actuator/metrics` - JVM, HTTP, DB metrics

### Logging
- Format: JSON (production) / Console (dev)
- Levels: `INFO` root, `DEBUG` for `com.polling.platform`
- Correlation ID via `RequestFailureLoggingFilter`

## Security Checklist

- [x] JWT signature verification (RS256 via JWKS)
- [x] Audience validation
- [x] Issuer validation
- [x] Token expiration check
- [x] CORS restricted to `FRONTEND_ORIGIN`
- [x] Role-based endpoint protection
- [x] SQL injection prevention (JPA params)
- [x] XSS prevention (Spring Security headers)
- [x] CSRF disabled (stateless JWT)
- [x] Rate limiting (Redis-backed, ready to enable)
- [x] Audit logging for admin actions

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Flyway checksum mismatch | `mvn flyway:repair` (dev only) |
| DB connection refused | Check `SPRING_DATASOURCE_URL`, network |
| Auth0 401 | Verify `AUTH0_AUDIENCE` matches API identifier |
| CORS error | Check `FRONTEND_ORIGIN` matches exactly (no trailing slash) |
| WebSocket 404 | Ensure `/ws` path matches `WebSocketConfig` |
| Scheduler not running | Verify `@EnableScheduling` on main class |

---

**Note**: This backend serves API and WebSocket only. Frontend is deployed separately to GitHub Pages.