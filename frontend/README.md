# PollOrbit Frontend

Next.js 15 (App Router) frontend for the PollOrbit polling platform.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Custom components with Framer Motion animations
- **3D Graphics**: Three.js + React Three Fiber + @react-three/drei
- **Authentication**: @auth0/auth0-react 2.31
- **Real-time**: @stomp/stompjs + sockjs-client (WebSocket/STOMP)
- **Charts**: Three.js-based custom visualizations
- **Build**: Static export for GitHub Pages

## Project Structure

```
frontend/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout with Auth0 provider
│   ├── page.tsx                  # Homepage
│   ├── globals.css               # Global styles + Tailwind
│   ├── explore/                  # Poll discovery page
│   │   └── page.tsx
│   ├── poll/                     # Poll detail page
│   │   └── [id]/page.tsx
│   ├── create/                   # Poll creation wizard
│   │   └── page.tsx
│   ├── dashboard/                # User dashboard
│   │   └── page.tsx
│   ├── analytics/                # Poll analytics
│   │   └── [id]/page.tsx
│   └── admin/                    # Admin dashboard
│       └── page.tsx
├── components/                   # Reusable React components
│   ├── ui/                       # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Select.tsx
│   │   └── ...
│   ├── poll/                     # Poll-specific components
│   │   ├── PollCard.tsx
│   │   ├── PollForm.tsx
│   │   ├── VoteButtons.tsx
│   │   ├── ResultsChart.tsx
│   │   ├── CountdownTimer.tsx
│   │   └── ...
│   ├── layout/                   # Layout components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Navigation.tsx
│   ├── auth/                     # Auth components
│   │   ├── LoginButton.tsx
│   │   ├── UserMenu.tsx
│   │   └── ProtectedRoute.tsx
│   ├── charts/                   # 3D chart components
│   │   ├── BarChart3D.tsx
│   │   ├── PieChart3D.tsx
│   │   └── ProgressBar3D.tsx
│   └── common/                   # Shared components
│       ├── LoadingSpinner.tsx
│       ├── ErrorBoundary.tsx
│       └── ...
├── lib/                          # Utilities & configurations
│   ├── api.ts                    # API client (fetch wrapper)
│   ├── auth0.ts                  # Auth0 configuration
│   ├── websocket.ts              # STOMP WebSocket client
│   ├── utils.ts                  # Helper functions
│   ├── constants.ts              # App constants
│   └── types.ts                  # TypeScript types
├── public/                       # Static assets
│   ├── images/
│   └── favicon.ico
├── styles/                       # Additional styles
│   └── globals.css
├── Dockerfile                    # Multi-stage Docker build
├── next.config.js                # Next.js configuration
├── tailwind.config.js            # Tailwind configuration
├── tsconfig.json                 # TypeScript configuration
├── postcss.config.js             # PostCSS configuration
└── package.json
```

## Key Features

### Pages
- **Homepage** (`/`) - Hero, featured polls, CTA to explore/create
- **Explore** (`/explore`) - Searchable, filterable poll list with pagination
- **Poll Detail** (`/poll/[id]`) - Full poll view, live results, voting
- **Create Poll** (`/create`) - Multi-step wizard (details → options → schedule → preview)
- **Dashboard** (`/dashboard`) - User's polls (draft/live/ended), create new
- **Analytics** (`/analytics/[id]`) - Detailed poll analytics & charts
- **Admin** (`/admin`) - Platform stats, user management, audit logs

### Real-time Features
- **Live Voting** - STOMP WebSocket subscription to `/topic/poll/{pollId}`
- **Live Countdown** - Client-side timer synced with server expiry
- **Auto-status Updates** - Poll status changes reflected without refresh

### Authentication Flow
1. User clicks "Sign In" → Redirects to Auth0 Universal Login
2. On callback, Auth0 React SDK stores tokens in memory
3. Access token attached to API requests via `api.ts` interceptor
4. Token refreshed automatically by SDK

## Development

### Prerequisites
- Node.js 20+
- Backend running on `http://localhost:8080` (or configure `NEXT_PUBLIC_API_URL`)

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
# Opens http://localhost:3000
```

### Environment Variables
Create `.env.local` (git-ignored):
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_AUTH0_DOMAIN=your-tenant.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-client-id
NEXT_PUBLIC_AUTH0_AUDIENCE=https://pollorbit-api
```

### Build for Production
```bash
# Static export for GitHub Pages
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/pollOrbit npm run build
# Output in ./out/
```

### Linting
```bash
npm run lint
```

## Docker

### Build Image
```bash
docker build -t pollorbit-frontend .
```

### Run Container
```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.example.com \
  -e NEXT_PUBLIC_AUTH0_DOMAIN=tenant.auth0.com \
  -e NEXT_PUBLIC_AUTH0_CLIENT_ID=xxx \
  -e NEXT_PUBLIC_AUTH0_AUDIENCE=https://pollorbit-api \
  pollorbit-frontend
```

## GitHub Pages Deployment

The GitHub Actions workflow (`.github/workflows/pages.yml`) handles deployment:
1. Sets `GITHUB_PAGES=true` and `NEXT_PUBLIC_BASE_PATH=/pollOrbit`
2. Runs `npm run build` (outputs to `./out/`)
3. Uploads `./out/` as Pages artifact
4. Deploys to `https://kumarniket.github.io/pollOrbit/`

### Local Preview of Static Export
```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/pollOrbit NEXT_PUBLIC_API_URL=https://your-api.onrender.com npm run build
npx serve out -p 3000
```

## API Client (`lib/api.ts`)

Centralized fetch wrapper with:
- Base URL from `NEXT_PUBLIC_API_URL`
- Automatic Auth0 token injection
- Error handling & type-safe responses
- Request/response interceptors

```typescript
import { api } from '@/lib/api';

// GET
const polls = await api.get<Poll[]>('/api/polls/public?page=0&size=10');

// POST with auth
const poll = await api.post<Poll>('/api/polls', pollData);

// WebSocket connection
import { connectWebSocket } from '@/lib/websocket';
const stompClient = connectWebSocket(pollId, onMessage);
```

## WebSocket (`lib/websocket.ts`)

STOMP over SockJS client:
- Connects to `${API_URL}/ws`
- Subscribes to `/topic/poll/{pollId}` for live votes
- Sends votes to `/app/poll/{pollId}/vote`
- Auto-reconnect with exponential backoff
- Heartbeat every 30s

## TypeScript Types (`lib/types.ts`)

Core types matching backend DTOs:
- `Poll`, `PollOption`, `Vote`
- `PollDetailResponse`, `PollAnalyticsResponse`
- `UserPollSummary`, `UserProfile`
- `Location` (Country, State, District)
- `PollStatus` enum: DRAFT, UPCOMING, LIVE, ENDED, CLOSED

## Styling

### Tailwind Config
- Custom colors: `primary`, `secondary`, `success`, `warning`, `danger`
- Custom animations: `fade-in`, `slide-up`, `pulse-soft`
- Dark mode: class-based (toggle via `localStorage`)

### Component Patterns
- `clsx` + `tailwind-merge` for conditional classes
- Framer Motion for page transitions & micro-interactions
- CSS variables for dynamic theming

## 3D Visualizations

Using React Three Fiber:
- `BarChart3D` - Vote distribution bars
- `PieChart3D` - Percentage breakdown
- `ProgressBar3D` - Live voting progress
- Optimized with `useFrame` for animations
- Lazy-loaded with `next/dynamic` (SSR disabled)

## Testing

```bash
# Unit/component tests (when added)
npm test

# E2E tests via app-test/
cd ../app-test && npm run test:ui
```

## Performance

- **Static Export** - No server runtime, fast CDN delivery
- **Code Splitting** - Automatic per-route + dynamic imports for heavy components
- **Image Optimization** - `next/image` with remote patterns for Auth0 avatars
- **Font Optimization** - `next/font` with Inter variable font
- **Bundle Analysis** - `ANALYZE=true npm run build`

## Accessibility

- Semantic HTML5
- ARIA labels on interactive elements
- Focus management in modals/dropdowns
- Color contrast ratios (WCAG AA)
- Keyboard navigation support
- Screen reader tested

## Browser Support

- Chrome 120+
- Firefox 120+
- Safari 17+
- Edge 120+

## Environment-Specific Configs

| Env | API URL | Base Path | Auth0 |
|-----|---------|-----------|-------|
| Local | `http://localhost:8080` | `/` | Dev tenant |
| Preview | `https://preview-api.example.com` | `/pollOrbit` | Staging tenant |
| Production | `https://pollorbit.onrender.com` | `/pollOrbit` | Prod tenant |

---

**Note**: This frontend is a static export. All dynamic functionality (auth, voting, real-time) calls the deployed backend API.