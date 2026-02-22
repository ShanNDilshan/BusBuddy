# AliTech ASI — Backend API

Production-grade Node.js/Express backend with JWT authentication, RBAC, and PostgreSQL (Supabase).

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in your values
cp .env.example .env

# 3. Run database migration
npm run migrate

# 4. Start development server (with auto-reload)
npm run dev

# 5. Start production server
npm start
```

## Docker

```bash
# Build and run
docker compose up --build -d

# View logs
docker compose logs -f backend
```

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register new USER |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh tokens |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/schools` | List all schools |
| GET | `/api/schools/map` | Schools with user counts |

### Admin (requires ADMIN role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/total-schools` | Total school count |
| GET | `/api/admin/total-users` | Total user count |
| GET | `/api/admin/users-per-school` | Users per school |
| GET | `/api/admin/users` | Paginated user list |

## Architecture

```
src/
├── config/          # Environment, constants, logger
├── database/        # pg Pool, migrations
├── middlewares/     # Auth, RBAC, rate-limit, validation, errors
├── utils/           # AppError, response helpers, token & hash utils
├── modules/
│   ├── auth/        # Registration, login, refresh, logout
│   ├── school/      # Public school endpoints
│   └── admin/       # Admin dashboard endpoints
├── app.js           # Express middleware stack
└── server.js        # HTTP server + graceful shutdown
```

Each module follows: **Route → Controller → Service → Repository**

## Security

| Feature | Details |
|---------|---------|
| Password hashing | bcrypt, 12 salt rounds |
| Refresh tokens | SHA-256 hash stored in DB, HttpOnly Secure cookie |
| Token rotation | Old token revoked on every refresh |
| Rate limiting | 5 login attempts/15min, 100 req/min general |
| Input validation | express-validator on all inputs |
| SQL injection | Parameterized queries only |
| Headers | helmet() hardening |
| CORS | Whitelist-based origin |
| Graceful shutdown | Pool drained, server closed on SIGTERM/SIGINT |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default: 3000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `CORS_ORIGIN` | Allowed origin for CORS |
