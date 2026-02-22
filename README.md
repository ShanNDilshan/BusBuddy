# BusBuddy Platform Monorepo

Full-stack school bus management and tracking platform, combining:

- **Admin Dashboard Web** (React + Vite + Tailwind)
- **Backend API** (Node.js + Express + PostgreSQL/Supabase)
- **Mobile App** (Flutter + Riverpod + Dio)

> This README is intended as the root GitHub documentation for the entire project.

---

## Overview & Architecture

- **Single Backend API** at `/api` used by both the web dashboard and the mobile app.
- **JWT-based authentication** with short-lived access tokens and long-lived refresh tokens.
- **Role-based access control (RBAC)** with `ADMIN` and `USER` roles.
- **Supabase PostgreSQL** as the primary data store.
- **Google Maps** integration on both web and mobile for school/map views.
- **Multiple flavors/environments** for the mobile app (`dev`, `staging`, `qa`, `prod`).

### High-Level Data Flow

1. User authenticates via `/api/auth/login`.
2. Backend issues:
   - **Access token** (JWT) – short-lived, used as `Authorization: Bearer <token>`.
   - **Refresh token** (JWT) – long-lived, used to rotate access tokens.
3. Web dashboard stores the access token **in memory only** and uses an **HttpOnly cookie** for the refresh token.
4. Mobile app stores tokens securely via `flutter_secure_storage`.
5. Both clients hit the same REST API for:
   - Authentication (`/api/auth/*`)
   - School lookup and map data (`/api/schools`, `/api/schools/map`)
   - Admin analytics (`/api/admin/*`, ADMIN only).

---

## Screenshots

### Admin Dashboard Web

- **Authentication Page**  
  ![Web Auth](assets/web_auth_page.png)

- **Home Dashboard (Stats)**  
  ![Web Home](assets/web-home.png)

- **Users Management**  
  ![Web Users](assets/web-users.png)

- **Map View (Schools)**  
  ![Web Map](assets/web%20map.png)

- **Light/Dark Theme**  
  ![Web Light/Dark](assets/web-light.png)

### Mobile App

- **Authentication Page**  
  ![Mobile Auth](assets/mobile%20auth.jpg)

- **Home / Dashboard**  
  ![Mobile Home](assets/mobile-home.jpg)

- **Loading / Splash State**  
  ![Mobile Loading](assets/mobile-loading.jpg)

- **Map View**  
  ![Mobile Map](assets/mobile-map.jpg)

- **Notifications / Alerts (Empty State)**  
  ![Mobile Notify](assets/mobile-notify.jpg)

### Supabase / Backend

- **Supabase Console**  
  ![Supabase](assets/supabase.png)

> Default admin credentials used for local development are stored in: `assets/username and password.txt`.

---

## Repository Structure

```text
Admin_Dashboard_Web/   # React admin dashboard
Backend/               # Node.js/Express API
Mobile/
  busbuddy_mobile/     # Flutter mobile app
assets/                # Shared documentation assets/screenshots
```

---

## Backend API (Node.js + Express)

Location: `Backend/`

A production-grade REST API powering both the admin dashboard and the mobile app.

### Tech Stack

- **Node.js 20+**, **Express 4**
- **PostgreSQL (Supabase)** via `pg`
- **JWT** (`jsonwebtoken`) for auth
- **bcrypt** for password hashing
- **helmet** for security headers
- **cors** with whitelist configuration
- **rate-limiter-flexible** for login & general rate limiting
- **winston** for structured logging

### Key Features

- **Authentication & Tokens**
  - `/api/auth/register` – create `USER` accounts.
  - `/api/auth/login` – returns `{ user, accessToken, refreshToken }`.
  - `/api/auth/refresh` – rotates tokens, returns `{ accessToken, refreshToken }`.
  - `/api/auth/logout` – revokes refresh token & clears cookie.
  - Access tokens: short-lived; signed with `JWT_ACCESS_SECRET`.
  - Refresh tokens: long-lived; signed with `JWT_REFRESH_SECRET`, stored hashed in DB.
  - Refresh token is:
    - **Set as HttpOnly Secure cookie** (path `/api/auth`) for web clients.
    - **Also returned in response body** for mobile clients.

- **RBAC (Role-Based Access Control)**
  - `authenticate` middleware validates `Authorization: Bearer <accessToken>` and attaches `req.user = { userId, role }`.
  - `authorize` middleware ensures `role === 'ADMIN'` for admin routes.

- **Rate Limiting & Security**
  - Login limiter: 5 attempts / 15 minutes per IP.
  - General limiter: 100 requests / minute per IP.
  - `helmet()` + `x-powered-by` disabled.
  - All SQL queries use parameterized statements.

- **API Structure** (from `Backend/apidoc.md`)
  - **Public**
    - `GET /api/health`
    - `POST /api/auth/register`
    - `POST /api/auth/login`
    - `POST /api/auth/refresh`
    - `POST /api/auth/logout`
    - `GET /api/schools`
    - `GET /api/schools/map`
  - **Admin-only** (requires `Authorization: Bearer <accessToken>` with `role = ADMIN`)
    - `GET /api/admin/total-schools`
    - `GET /api/admin/total-users`
    - `GET /api/admin/users-per-school`
    - `GET /api/admin/users` (cursor-based pagination).

All responses follow a consistent envelope:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

### Environment Variables

Defined and validated in `Backend/src/config/env.js`.

Required in `.env`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgres://...
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
CORS_ORIGIN=http://localhost:5173
```

If any required variable is missing, the process fails fast on startup.

### Running the Backend Locally

From `Backend/`:

```bash
# 1. Install dependencies
npm install

# 2. Copy template and configure
cp .env.example .env
# Edit .env with DB URL, JWT secrets, CORS_ORIGIN, etc.

# 3. Run migrations
npm run migrate

# 4. Start in dev mode (auto-reload)
npm run dev

# or start in production mode
npm start
```

The API will be available at: `http://localhost:3000` (or `http://<your-ip>:3000`).

### Running Backend with Docker

From `Backend/`:

```bash
cp .env.example .env
# Edit .env

docker compose up --build -d

# Run migrations inside the container
docker compose exec backend node src/database/migrate.js

# View logs
docker compose logs -f backend
```

By default, the backend container exposes port `3000`.

---

## Admin Dashboard Web (React + Vite)

Location: `Admin_Dashboard_Web/`

A modern admin dashboard for managing schools, users, and map visualizations.

### Tech Stack

- **React 18**, **Vite**
- **Tailwind CSS** (+ `@tailwindcss/forms`)
- **TanStack Query** for server-state caching
- **Axios** with interceptors for JWT and silent refresh
- **React Router v6** with lazy-loaded routes
- **@react-google-maps/api** for Google Maps
- **Headless UI + Heroicons** for accessible UI

### Architecture & State Management

- `src/app/App.jsx`
  - Wraps the app with:
    - `QueryClientProvider` (TanStack Query) – handles API caching, stale times, retries.
    - `AuthProvider` – custom auth context.
    - `RouterProvider` – React Router.
  - Query defaults:
    - `staleTime: 5 minutes`
    - `gcTime: 10 minutes`
    - `refetchOnWindowFocus: false`

- `src/features/auth/context/AuthContext.jsx`
  - Holds `user` and `accessToken` in **React state only**.
  - **Silent refresh on app load**:
    - Calls `/api/auth/refresh` (via `refreshToken()`), using HttpOnly cookie.
    - On success, sets new access token and restores user from `sessionStorage` metadata.
  - **Login**:
    - Calls `/api/auth/login` with email/password.
    - Ensures `user.role === 'ADMIN'` – rejects non-admins.
    - Stores user metadata in `sessionStorage` (no tokens stored there).
  - **Logout**:
    - Calls `/api/auth/logout`.
    - Clears in-memory token, user, and `sessionStorage`.

- `src/services/axios.js`
  - Axios instance with:
    - `baseURL` from `VITE_API_URL`.
    - `withCredentials: true` (for HttpOnly cookie).
    - Request interceptor adds `Authorization: Bearer <accessToken>` from the auth context.
    - Response interceptor:
      - On `401` (non-auth endpoints):
        - Attempts `/api/auth/refresh`.
        - Updates access token via `window.__setAccessToken` hook.
        - Retries the original request.
      - Queues pending 401-failed requests while refresh is in progress to avoid token stampede.
      - If refresh fails, triggers `forceLogout()`.

### Routing & Protection

- `src/app/router.jsx`
  - `/login` – LoginPage.
  - `/unauthorized` – UnauthorizedPage.
  - `/dashboard` – Wrapped in `ProtectedRoute` + `DashboardLayout`:
    - index: dashboard stats.
    - `/dashboard/users` – users management.
    - `/dashboard/map` – map view.
  - `/` redirects to `/dashboard`.
  - `*` – NotFoundPage.

- `src/components/layout/ProtectedRoute.jsx`
  - If `isLoading` – shows loading screen.
  - If not authenticated – redirects to `/login` (preserving `from` location).
  - If not admin – redirects to `/unauthorized`.

### Map & Theming

- `src/styles/mapStyles.js` defines `darkMapStyle` to match the dark theme.
- Google Maps API key is injected via `VITE_GOOGLE_MAPS_API_KEY`.

### Environment Variables (Web)

Create `Admin_Dashboard_Web/.env`:

```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

For testing from another device (e.g., phone or tablet hitting the web UI):

```env
VITE_API_URL=http://<your-local-ip>:3000
```

Replace `<your-local-ip>` with the IPv4 address of your backend machine (see **Network Setup** below).

### Running the Admin Dashboard

From `Admin_Dashboard_Web/`:

```bash
# Install dependencies
npm install

# Start dev server (default: http://localhost:5173)
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview
```

### Docker (Admin Dashboard + Backend)

From `Admin_Dashboard_Web/`:

```bash
docker-compose up --build
```

- Nginx serves the built dashboard on port `80`.
- Nginx proxies `/api/*` requests to the backend (`http://backend:3000`).

---

## Mobile App (Flutter)

Location: `Mobile/busbuddy_mobile/`

A Flutter application for students/parents to authenticate, view schools, track buses on the map, and receive alerts.

### Tech Stack

- **Flutter 3.32.8**, **Dart 3.8.1**
- **Riverpod** (`flutter_riverpod`, `riverpod_annotation`) for state management
- **Dio** for HTTP networking
- **PrettyDioLogger** for debug logging
- **Envied** for environment configuration
- **Freezed** + **json_serializable** for models
- **flutter_secure_storage** for sensitive data (tokens)
- **shared_preferences**, **Hive** for caching and preferences
- **google_maps_flutter** for map features

### Flavors & Environments

Entry points in `lib/`:

- `main_dev.dart` – Development
- `main_stag.dart` – Staging
- `main_qa.dart` – QA
- `main_prod.dart` – Production

Environment configuration: `lib/config/env/env.dart` (generated with Envied).

Example `.env.dev` (from `SETUP.md`):

```env
BASE_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=...
ENV_NAME=development
```

> For real devices, you **must** replace `localhost` with the machine IP. See **Shared Network Setup** below.

`FlavorConfig` (in `lib/config/flavors/flavor_config.dart`) holds the active flavor, base URL, and environment name.

### Networking & Auth Flow

- `lib/core/network/dio_client.dart`
  - Creates `Dio` with `baseUrl: Env.baseUrl`.
  - Sets sensible timeouts and JSON headers.
  - Attaches `AuthInterceptor`.

- `lib/core/network/dio_interceptor.dart`
  - Adds `Authorization: Bearer <accessToken>` for non-public endpoints.
  - Uses `SecureStorageService` to read the stored access token.
  - Leaves 401 handling to the auth layer (no auto-refresh in the interceptor to avoid tight coupling).

- `lib/core/storage/storage_service.dart`
  - `SecureStorageService` (flutter_secure_storage) for:
    - access token, refresh token
    - user id, role, email, name, school id
  - `PreferencesService` (shared_preferences) for:
    - theme mode
    - cached schools JSON and timestamp
  - `StorageService.init()` must be called before runApp (done in `main_*.dart`).

- **Token & Auth Strategy** (from mobile README & SETUP):
  - Access token:
    - Stored in Riverpod state and/or secure storage.
    - Attached to all protected API calls via interceptor.
  - Refresh token:
    - Stored only in `flutter_secure_storage`.
    - Used with `/api/auth/refresh` to rotate tokens.
  - Auto-refresh:
    - Background timer (every ~10 minutes) calls `/api/auth/refresh`.
    - Updates stored tokens.
  - On app launch:
    - If refresh token exists → try refresh; if valid and role is `USER` → navigate to home.
    - If invalid/expired or role is `ADMIN` → force logout → login screen.
  - Logout:
    - Calls `/api/auth/logout` with refresh token.
    - Clears both secure and shared storage.

- **Role Enforcement**
  - Mobile client allows **USER** role only.
  - If the backend returns an `ADMIN` role for login, the mobile app rejects the login and forces logout.

### Features

As described in `Mobile/busbuddy_mobile/README.md`:

- **Auth**
  - Login with school selection (USER role)
  - Secure token lifecycle and auto-refresh

- **Home Dashboard**
  - User info
  - Cards with school stats

- **Live Map**
  - Google Maps integration
  - School markers with info
  - Bus routes polylines (via `assets/data/bus_routes.json`)

- **Alerts & Notifications**
  - Empty state ready for integration with push notifications.

- **School Lookup/Search**
  - Search by school name
  - Cached results for offline-ish support via `shared_preferences`.

### Mobile Setup & Running

From `Mobile/busbuddy_mobile/`:

```bash
# Install dependencies
flutter pub get

# Generate code (Envied, Freezed, etc.)
flutter pub run build_runner build --delete-conflicting-outputs
```

Configure environment files (example for dev):

```bash
cp .env.example .env.dev
# edit .env.dev with your BASE_URL, GOOGLE_MAPS_API_KEY, ENV_NAME
```

Run the app (development flavor):

```bash
flutter run --flavor dev --target lib/main_dev.dart
```

Other flavors:

```bash
# Staging
flutter run --flavor staging --target lib/main_stag.dart

# QA
flutter run --flavor qa --target lib/main_qa.dart

# Production
flutter run --flavor prod --target lib/main_prod.dart
```

See `Mobile/busbuddy_mobile/SETUP.md` for detailed Android/iOS Google Maps configuration and build commands.

---

## Shared Network Setup (Backend + Mobile on Same Network)

To test the backend and mobile app together on real devices:

1. **Connect both devices to the same network**
   - Your development machine (running the backend) and the phone/emulator must be on the same Wi‑Fi/LAN.

2. **Find your machine IP address (Windows)**
   - Open **Command Prompt**.
   - Run: `ipconfig`
   - Look for `IPv4 Address` in your active network adapter, e.g. `192.168.1.42`.

3. **Configure Backend**
   - The backend can continue to listen on `0.0.0.0:3000` (default when using `app.listen(PORT)`).
   - For local Postman/web testing on the same machine you can use:
     - `http://localhost:3000` **or** `http://192.168.1.42:3000`.

4. **Configure Mobile BASE_URL**
   - In `Mobile/busbuddy_mobile/.env.dev` (and other env files as needed), set:

     ```env
     BASE_URL=http://192.168.1.42:3000
     ```

   - Re-run `flutter pub run build_runner build --delete-conflicting-outputs` after changing `.env.*` files.

5. **Configure Web Dashboard (if accessed from another device)**
   - In `Admin_Dashboard_Web/.env`:

     ```env
     VITE_API_URL=http://192.168.1.42:3000
     ```

   - Restart the dev server: `npm run dev`.

6. **Test**
   - Backend health: `http://192.168.1.42:3000/api/health` from phone browser or Postman.
   - Mobile app login: run dev flavor; it should hit `http://192.168.1.42:3000/api/auth/login`.

> Note: On Android emulators, `10.0.2.2` can be used as a special alias to the host machine, but using your LAN IP (`192.168.x.x`) works for both real devices and emulators.

---

## Special Behaviors & Implementation Details

### Caching & Performance

- **Backend**
  - Uses in-memory rate limiting to protect endpoints.
  - Database pooling via `pg.Pool`.

- **Web (Admin_Dashboard_Web)**
  - **TanStack Query** caches responses for 5 minutes (e.g., dashboard stats, user lists, school map data).
  - Map styles are pre-defined for dark mode for GPU-efficient rendering.
  - Routes are lazy-loaded for smaller initial bundle size.

- **Mobile**
  - School lookup results cached in `shared_preferences` with a `last_schools_fetch` timestamp.
  - Offline-friendly lookup using cached schools when network is unavailable.
  - Hive is available for more advanced offline caching if needed.

### State Management

- **Web**
  - Auth state via `AuthContext` (React Context + hooks).
  - Server state via TanStack Query; minimal local component state.

- **Mobile**
  - **Riverpod** used for:
    - Feature-specific providers (auth, home, map, lookups).
    - Global Dio client and storage services.
  - Clean Architecture layers (`data`, `domain`, `presentation`) per feature.

### Silent Refresh & Auth Flows

- **Web**
  - On initial load, attempts `/api/auth/refresh` using HttpOnly cookie.
  - Axios response interceptor:
    - On 401 (excluding `/auth/login` and `/auth/refresh`): queues the failing request, performs a single refresh request, then retries all queued requests with the new token.
  - If refresh fails → clears auth state and redirects to `/login`.

- **Mobile**
  - On launch:
    - Checks for refresh token in secure storage.
    - If present → calls `/api/auth/refresh`.
    - If valid and role is `USER` → proceeds to home.
    - Otherwise → login screen.
  - In-app timer triggers silent refresh roughly every 10 minutes to keep tokens valid.

### Auth & Role Rules Summary

- **Admin Dashboard Web**
  - Only `ADMIN` role is allowed.
  - Non-admin attempts are explicitly rejected with an error message.

- **Mobile App**
  - Only `USER` role is allowed.
  - Any `ADMIN` login is treated as invalid and logged out.

- **Shared Backend Rules**
  - `ADMIN`-only routes under `/api/admin/*`.
  - Public routes for auth & school listing.

---

## Where to Go Next

- Detailed API payloads and Postman examples: `Backend/backend-test.md` and `Backend/apidoc.md`.
- Mobile architecture, testing, and flavor setup: `Mobile/busbuddy_mobile/README.md` and `Mobile/busbuddy_mobile/SETUP.md`.
- Admin dashboard-specific implementation details: `Admin_Dashboard_Web/README.md`.

This root README is designed to give you a single entry point to understand and run the full BusBuddy platform across web, backend, and mobile.
