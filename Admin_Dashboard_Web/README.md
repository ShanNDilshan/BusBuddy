# BusBuddy Admin Dashboard

A production-grade React admin dashboard for the BusBuddy school bus management platform.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 18** + **Vite** | Fast builds, HMR, modern React features |
| **Tailwind CSS** | Utility-first styling with custom brand tokens |
| **TanStack Query** | Server state management with caching, auto-refetch |
| **Axios** | HTTP client with interceptors for JWT handling |
| **React Router v6** | Client-side routing with lazy loading |
| **@react-google-maps/api** | Google Maps integration |
| **Headless UI + Heroicons** | Accessible UI primitives and icons |

## Why These Choices?

### Tailwind CSS
- Consistent spacing system (8px grid built-in)
- Dark mode via `class` strategy — no flash of wrong theme
- Custom brand tokens in config — single source of truth
- Purges unused styles — tiny production bundle

### TanStack Query
- Automatic caching eliminates redundant API calls
- `staleTime: 5min` reduces server load for dashboard stats
- `keepPreviousData` gives smooth pagination UX
- Built-in loading/error states reduce boilerplate

### Token Handling Strategy
```
┌─────────────────────────────────────────────┐
│ Access Token  → React state (in-memory only)│
│ Refresh Token → HttpOnly cookie (server-set)│
└─────────────────────────────────────────────┘
```
- **Access token** lives ONLY in React state — never in localStorage (prevents XSS theft)
- **Refresh token** is in an HttpOnly cookie — JavaScript cannot read it
- Axios interceptor automatically refreshes on 401 and retries the original request
- Queue-based refresh prevents stampede when multiple requests get 401 simultaneously
- If refresh fails → force logout and redirect to login

## Project Structure

```
src/
├── app/              # App root, router, error boundary
├── features/         # Feature modules (auth, dashboard, users, map)
│   ├── auth/         # Login, auth context, auth API
│   ├── dashboard/    # Dashboard home, stats
│   ├── users/        # User management, pagination
│   └── map/          # Google Maps, school markers
├── components/       # Shared components
│   ├── layout/       # DashboardLayout, Sidebar, Navbar, ProtectedRoute
│   └── ui/           # StatCard, Skeleton, EmptyState, ErrorState
├── services/         # Axios instance
├── styles/           # Map styles
├── hooks/            # Shared hooks
└── utils/            # Utilities
```

## Setup

### Prerequisites
- Node.js 20+
- npm 9+
- Backend running on port 3000

### Development

```bash
# Install dependencies
npm install

# Start dev server (port 5173)
npm run dev
```

### Environment Variables

Create `.env` in the project root:

```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### Google Maps Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create or select a project
3. Enable **Maps JavaScript API**
4. Create an API key under **Credentials**
5. (Optional) Restrict the key to your domain
6. Add the key to `.env` as `VITE_GOOGLE_MAPS_API_KEY`

### Production Build

```bash
npm run build
npm run preview  # Preview production build locally
```

## Docker

### Build & Run with Docker Compose

```bash
# From the Admin_Dashboard_Web directory
docker-compose up --build
```

This starts:
- **Frontend** at `http://localhost:80` (nginx)
- **Backend** at `http://localhost:3000` (Node.js)

The nginx config proxies `/api/*` requests to the backend container, eliminating CORS issues in production.

### Build Frontend Only

```bash
docker build -t busbuddy-admin .
docker run -p 80:80 busbuddy-admin
```

## Security

- Access tokens stored only in memory (never localStorage/sessionStorage)
- Refresh tokens handled via HttpOnly cookies
- ADMIN role verified on login response — non-admins are blocked
- ProtectedRoute enforces authentication + role checks
- Axios interceptors handle token refresh transparently
- CORS configured with whitelist-based origin checking
- CSP and security headers set by both Helmet (backend) and nginx

## Performance

- **Code splitting**: Routes are lazy-loaded with `React.lazy`
- **Memoization**: `React.memo` on UserRow, StatCard; `useMemo` on expensive computations
- **Caching**: TanStack Query with 5-minute stale time
- **Bundle splitting**: Vendor, query, and maps chunks separated
- **Debounced search**: Map school search uses controlled input
