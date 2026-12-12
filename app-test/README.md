# PollOrbit Playwright Automation Suite (`app-test`)

Welcome to the **PollOrbit QA & Automation Suite** structured by your Senior Automation Engineer.

## Folder Structure
```text
app-test/
├── package.json          # Playwright & TypeScript dependencies and scripts
├── playwright.config.ts  # Playwright configuration (reports, screenshots, retries, baseURL)
├── ui.spec.ts            # UI scenario automation (screens, button audits, form checks)
├── api.spec.ts           # API automation & endpoint health checks
└── poll-flow.spec.ts     # Mocked API test for Explore-to-poll-detail navigation
```

---

## Getting Started & Running Tests

### 1. Install Dependencies
Open your terminal inside the `app-test` folder or root project and install packages:
```bash
cd app-test
npm install
npx playwright install
```

### 2. Run UI Automation Tests
To run UI test scenarios (screens, buttons, form validations):
```bash
npm run test:ui
```
*(To run with Playwright UI inspector mode for debugging: `npx playwright test ui.spec.ts --ui`)*

### 3. Run API Automation Tests
The API suite checks health, Swagger/OpenAPI, public polls, authentication requirements, and all 790 districts across India's 36 states and union territories:

```bash
npm run test:api
```

Run only one environment:

```bash
npm run test:api -- --grep "Environment: Live"
npm run test:api -- --grep "Environment: Local"
```

Set `API_BASE_URL` to override the local backend origin (default `http://localhost:8080`). The live backend URL is configured in `base.config.ts`.

### 4. Verify Explore-to-detail poll navigation

Start the frontend with `npm run dev` from the `frontend` folder, then run this from `app-test`:

```bash
npx playwright test poll-flow.spec.ts --reporter=line
```

This test stubs the public poll, poll detail, and analytics API responses. It checks that an API-backed poll appears in Explore and that opening its card displays the same poll ID/title on the detail page. It does not test Auth0, create a real poll, or modify live votes. The default UI URL is `http://localhost:3000`; set `BASE_URL` if the frontend uses a different port.

### 5. Run All Tests & View HTML Report
```bash
npm test
npm run report
```

---

## Test Cases Summary & Minor Comments

| Test ID | Type | Target / Component | Description & Minor Comments |
| :--- | :--- | :--- | :--- |
| **TC-UI-01** | UI | Homepage (`/`) | Validates core branding, title, and initial landing page CTA buttons. |
| **TC-UI-02** | UI | Create Poll (`/create`) | Tests question input, option generation, and publish button hover/click integrity. |
| **TC-UI-03** | UI | Navigation & Header | Iterates through all header/nav links to verify visibility and routing metadata. |
| **TC-UI-04** | UI | Button Interaction Audit | Scans all interactive buttons on the page, checking for hidden/disabled states and unhandled JS console errors. |
| **TC-API-01** | API | Health | Requires `/actuator/health` to return `200` and `{"status":"UP"}`. |
| **TC-API-02** | API | Swagger/OpenAPI | Checks Swagger UI, the JSON spec, all HTTP routes, and bearer-token documentation. |
| **TC-API-03** | API | Public polls | Verifies `/api/polls/public` returns a paginated JSON response. |
| **TC-API-04** | API | Locations | Checks all 36 State/UTs and verifies all 790 district records are available. |
| **TC-API-05** | API | Authentication | Confirms account, write, and admin endpoints reject anonymous requests. |
