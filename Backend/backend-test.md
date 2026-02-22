# AliTech ASI — Backend Testing Guide

Complete API testing guide with Postman payloads and deployment instructions.

---

## Table of Contents

- [Running the Project](#running-the-project)
- [API Testing (Postman)](#api-testing-postman)

---

## Running the Project

### Option 1: Normal (Local Node.js)

**Prerequisites:** Node.js v20+ installed (`node -v` to check)

```bash
# 1. Install dependencies
npm install

# 2. Create .env from template
cp .env.example .env
# Edit .env with your actual values (DB URL, JWT secrets, etc.)

# 3. Run database migration (creates tables + indexes)
npm run migrate

# 4. Start in development mode (auto-reload on file changes)
npm run dev

# 5. Or start in production mode
npm start
```

Server will be available at `http://localhost:3000`

### Option 2: Docker

**Prerequisites:** Docker & Docker Compose installed

```bash
# 1. Create .env file (same as above)
cp .env.example .env
# Edit .env with your actual values

# 2. Build and start the container
docker compose up --build -d

# 3. Run migration inside the container
docker compose exec backend node src/database/migrate.js

# 4. View logs
docker compose logs -f backend

# 5. Stop the container
docker compose down
```

Container runs on `http://localhost:3000` (port configurable via `PORT` in `.env`)

### Seed Data (Required Before Testing)

Connect to your Supabase SQL editor and run:

```sql
-- Insert sample schools
INSERT INTO schools (name, address, latitude, longitude) VALUES
  ('Ali Institute of Technology', '123 Main Street, Karachi', 24.8607, 67.0011),
  ('Beacon Academy', '456 Park Avenue, Lahore', 31.5204, 74.3587),
  ('Crescent Public School', '789 Garden Road, Islamabad', 33.6844, 73.0479);

-- Insert an ADMIN user (password: Admin1234)
-- Hash generated with bcrypt 12 rounds
INSERT INTO users (full_name, email, password, role, school_id) VALUES
  ('Admin User', 'admin@alitech.com', '$2b$12$LJ3m4ys3Lg8kOy0q5FfUXOQZHGYaq7Kz0yGJlQo8z0E0yvMcVSLVi', 'ADMIN', 1);
```

> **Note:** The admin password hash above is for `Admin1234`. Register new users via the API instead of manually inserting.

---

## API Testing (Postman)

**Base URL:** `http://localhost:3000`

### Postman Setup

1. Create a new Collection: **AliTech ASI API**
2. Set collection variable: `baseUrl` = `http://localhost:3000`
3. Enable **Cookies** (Postman manages cookies automatically)
4. After login, save the `accessToken` from the response as a collection variable
5. For authenticated requests, set header: `Authorization: Bearer {{accessToken}}`

---

### 1. Health Check

```
GET {{baseUrl}}/api/health
```

**Headers:** None required

**Expected Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2026-02-22T02:07:29.133Z"
}
```

---

### 2. Get All Schools

```
GET http://localhost:3000/api/schools
```

**Headers:** None required

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "name": "Ali Institute of Technology",
      "address": "123 Main Street, Karachi",
      "latitude": 24.8607,
      "longitude": 67.0011
    },
    {
      "id": 2,
      "name": "Beacon Academy",
      "address": "456 Park Avenue, Lahore",
      "latitude": 31.5204,
      "longitude": 74.3587
    }
  ]
}
```

---

### 3. Get Schools Map (with user counts)

```
GET http://localhost:3000/api/schools/map
```

**Headers:** None required

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "name": "Ali Institute of Technology",
      "address": "123 Main Street, Karachi",
      "latitude": 24.8607,
      "longitude": 67.0011,
      "user_count": 1
    },
    {
      "id": 2,
      "name": "Beacon Academy",
      "address": "456 Park Avenue, Lahore",
      "latitude": 31.5204,
      "longitude": 74.3587,
      "user_count": 0
    }
  ]
}
```

---

### 4. Register — Success

```
POST http://localhost:3000/api/auth/register
```

**Headers:**
| Key | Value |
|-----|-------|
| Content-Type | application/json |

**Body (raw JSON):**
```json
{
  "full_name": "Shanuka Dilshan",
  "email": "shanuka@alitechnology.com",
  "password": "Secure1234",
  "school_id": 1
}
```

**Expected Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "id": 2,
    "full_name": "Ali Khan",
    "email": "ali@example.com",
    "role": "USER",
    "school_id": 1,
    "created_at": "2026-02-22T02:10:00.000Z"
  }
}
```

---

### 5. Register — Duplicate Email

```
POST http://localhost:3000/api/auth/register
```

**Body (raw JSON):**
```json
{
  "full_name": "Ali Khan",
  "email": "ali@example.com",
  "password": "Secure1234",
  "school_id": 1
}
```

**Expected Response:** `409 Conflict`
```json
{
  "success": false,
  "message": "An account with this email already exists."
}
```

---

### 6. Register — Invalid School

```
POST http://localhost:3000/api/auth/register
```

**Body (raw JSON):**
```json
{
  "full_name": "Test User",
  "email": "test@example.com",
  "password": "Test1234",
  "school_id": 999
}
```

**Expected Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "The selected school does not exist."
}
```

---

### 7. Register — Validation Error

```
POST http://localhost:3000/api/auth/register
```

**Body (raw JSON):**
```json
{
  "full_name": "",
  "email": "not-an-email",
  "password": "short",
  "school_id": -1
}
```

**Expected Response:** `422 Unprocessable Entity`
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "full_name", "message": "Full name is required." },
    { "field": "email", "message": "A valid email address is required." },
    { "field": "password", "message": "Password must be at least 8 characters long." },
    { "field": "school_id", "message": "A valid school ID is required." }
  ]
}
```

---

### 8. Login — Success

```
POST http://localhost:3000/api/auth/login
```

**Headers:**
| Key | Value |
|-----|-------|
| Content-Type | application/json |

**Body (raw JSON):**
```json
{
  "email": "ali@example.com",
  "password": "Secure1234",
  "school_id": 1
}
```

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": 2,
      "full_name": "Shanuka Dilshan",
      "email": "shanuka@alitechnology.com",
      "role": "USER",
      "school_id": 1
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

> **Dual-client support:**
> - **Web:** The `refreshToken` is also set as an HttpOnly cookie automatically — your frontend doesn't need to handle it.
> - **Mobile (Flutter):** Read `refreshToken` from the body and store it in `flutter_secure_storage`.

**Postman Auto-Save Script** (add to Tests tab):
```javascript
if (pm.response.code === 200) {
    var data = pm.response.json();
    pm.collectionVariables.set("accessToken", data.data.accessToken);
    pm.collectionVariables.set("refreshToken", data.data.refreshToken);
}
```

---

### 9. Login — Wrong Password

```
POST http://localhost:3000/api/auth/login
```

**Body (raw JSON):**
```json
{
  "email": "ali@example.com",
  "password": "WrongPassword1",
  "school_id": 1
}
```

**Expected Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

### 10. Login — Wrong School

```
POST http://localhost:3000/api/auth/login
```

**Body (raw JSON):**
```json
{
  "email": "ali@example.com",
  "password": "Secure1234",
  "school_id": 2
}
```

**Expected Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "The selected school does not match your registered school."
}
```

---

### 11. Refresh Tokens

```
POST http://localhost:3000/api/auth/refresh
```

**Option A — Web (cookie is sent automatically):**

**Headers:** None | **Body:** None

**Option B — Mobile (send token in body):**

**Headers:**
| Key | Value |
|-----|-------|
| Content-Type | application/json |

**Body (raw JSON):**
```json
{
  "refreshToken": "{{refreshToken}}"
}
```

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Tokens refreshed successfully.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

> Both tokens are rotated — old refresh token is revoked. The cookie is also updated for web clients.

**Postman Auto-Save Script** (Tests tab):
```javascript
if (pm.response.code === 200) {
    var data = pm.response.json();
    pm.collectionVariables.set("accessToken", data.data.accessToken);
    pm.collectionVariables.set("refreshToken", data.data.refreshToken);
}
```

---

### 12. Admin — Total Schools (No Auth)

```
GET http://localhost:3000/api/admin/total-schools
```

**Headers:** None

**Expected Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Authentication required. Please provide a valid token."
}
```

---

### 13. Admin — Total Schools (USER role)

```
GET http://localhost:3000/api/admin/total-schools
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{accessToken}} |

**Expected Response:** `403 Forbidden`
```json
{
  "success": false,
  "message": "Forbidden. You do not have permission to access this resource."
}
```

---

### 14. Login as ADMIN

> Make sure the admin user from the seed data exists, or update a user's role:
> ```sql
> UPDATE users SET role = 'ADMIN' WHERE email = 'ali@example.com';
> ```

```
POST http://localhost:3000/api/auth/login
```

**Body (raw JSON):**
```json
{
  "email": "admin@alitech.com",
  "password": "Admin1234",
  "school_id": 1
}
```

**Expected Response:** `200 OK` — Save the `accessToken` as `adminAccessToken`.

**Postman Auto-Save Script** (Tests tab):
```javascript
if (pm.response.code === 200) {
    var data = pm.response.json();
    pm.collectionVariables.set("adminAccessToken", data.data.accessToken);
}
```

---

### 15. Admin — Total Schools (ADMIN role)

```
GET http://localhost:3000/api/admin/total-schools
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{adminAccessToken}} |

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "total": 3
  }
}
```

---

### 16. Admin — Total Users

```
GET http://localhost:3000/api/admin/total-users
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{adminAccessToken}} |

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "total": 2
  }
}
```

---

### 17. Admin — Users Per School

```
GET http://localhost:3000/api/admin/users-per-school
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{adminAccessToken}} |

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": [
    { "school_id": 1, "school_name": "Ali Institute of Technology", "user_count": 2 },
    { "school_id": 2, "school_name": "Beacon Academy", "user_count": 0 },
    { "school_id": 3, "school_name": "Crescent Public School", "user_count": 0 }
  ]
}
```

---

### 18. Admin — List Users (Default Pagination)

```
GET http://localhost:3000/api/admin/users?limit=10
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{adminAccessToken}} |

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "users": [
      {
        "id": 1,
        "full_name": "Admin User",
        "email": "admin@alitech.com",
        "role": "ADMIN",
        "school_id": 1,
        "school_name": "Ali Institute of Technology",
        "created_at": "2026-02-22T02:00:00.000Z"
      },
      {
        "id": 2,
        "full_name": "Ali Khan",
        "email": "ali@example.com",
        "role": "USER",
        "school_id": 1,
        "school_name": "Ali Institute of Technology",
        "created_at": "2026-02-22T02:10:00.000Z"
      }
    ],
    "nextCursor": null
  }
}
```

> `nextCursor: null` means there are no more pages.

---

### 19. Admin — List Users (Cursor Pagination)

```
GET http://localhost:3000/api/admin/users?limit=1
```

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "users": [
      { "id": 1, "full_name": "Admin User", "email": "admin@alitech.com", ... }
    ],
    "nextCursor": 1
  }
}
```

**Next page:**
```
GET http://localhost:3000/api/admin/users?limit=1&cursor=1
```

```json
{
  "data": {
    "users": [
      { "id": 2, "full_name": "Ali Khan", "email": "ali@example.com", ... }
    ],
    "nextCursor": null
  }
}
```

---

### 20. Admin — List Users (Filter by School)

```
GET http://localhost:3000/api/admin/users?limit=10&schoolId=1
```

**Headers:**
| Key | Value |
|-----|-------|
| Authorization | Bearer {{adminAccessToken}} |

**Expected Response:** `200 OK` — Only users from school 1

---

### 21. Logout

```
POST http://localhost:3000/api/auth/logout
```

**Option A — Web (cookie sent automatically):**

**Headers:** None | **Body:** None

**Option B — Mobile (send token in body):**

**Headers:**
| Key | Value |
|-----|-------|
| Content-Type | application/json |

**Body (raw JSON):**
```json
{
  "refreshToken": "{{refreshToken}}"
}
```

**Expected Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully.",
  "data": null
}
```

> The `refresh_token` cookie is cleared (web). The refresh token is revoked in DB. Subsequent refresh attempts will fail.

---

### 22. Refresh After Logout (Should Fail)

```
POST http://localhost:3000/api/auth/refresh
```

**Expected Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Refresh token is required."
}
```

---

### 23. Rate Limit Test

Send **6 rapid** `POST /api/auth/login` requests with wrong password:

```
POST http://localhost:3000/api/auth/login

{
  "email": "ali@example.com",
  "password": "WrongPass1",
  "school_id": 1
}
```

**Requests 1–5:** `401 Unauthorized`

**Request 6:** `429 Too Many Requests`
```json
{
  "success": false,
  "message": "Too many login attempts. Please try again after 895 seconds."
}
```

**Response Header:** `Retry-After: 895`

---

### 24. 404 — Unknown Route

```
GET http://localhost:3000/api/unknown
```

**Expected Response:** `404 Not Found`
```json
{
  "success": false,
  "message": "Route GET /api/unknown not found."
}
```

---

## Quick Reference

| # | Method | URL | Auth | Description |
|---|--------|-----|------|-------------|
| 1 | GET | `/api/health` | — | Health check |
| 2 | GET | `/api/schools` | — | List schools |
| 3 | GET | `/api/schools/map` | — | Schools + user count |
| 4 | POST | `/api/auth/register` | — | Register USER |
| 5 | POST | `/api/auth/login` | — | Login |
| 6 | POST | `/api/auth/refresh` | Cookie OR Body | Rotate tokens |
| 7 | POST | `/api/auth/logout` | Cookie OR Body | Revoke + clear |
| 8 | GET | `/api/admin/total-schools` | ADMIN | School count |
| 9 | GET | `/api/admin/total-users` | ADMIN | User count |
| 10 | GET | `/api/admin/users-per-school` | ADMIN | Aggregation |
| 11 | GET | `/api/admin/users?cursor=&limit=&schoolId=` | ADMIN | Paginated users |
