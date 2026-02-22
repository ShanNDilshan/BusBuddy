# API Documentation

Base URL: `/api`

All responses share the envelope:

```
{
  "success": boolean,
  "message": string,
  "data": any,
  "errors"?: array
}
```

## Authentication

### POST /api/auth/register

- Public
- Body
  - `full_name` (string, <=255)
  - `email` (string, email)
  - `password` (string, >=8, must contain uppercase and digit)
  - `school_id` (integer, optional)
- Responses
  - 201: `data` = `{ id: int, full_name: string, email: string, role: "USER", school_id: int|null, created_at: ISO8601 }`
  - 422 validation, 409 email exists, 400 invalid school

### POST /api/auth/login

- Public, login rate-limited
- Body
  - `email` (string, email)
  - `password` (string)
  - `school_id` (integer, optional)
- Responses
  - 200: `data` = `{ user: { id, full_name, email, role, school_id, created_at }, accessToken: string(jwt), refreshToken: string(jwt) }` and HttpOnly cookie `refresh_token`
  - 401 invalid credentials/school, 429 rate limit, 422 validation

### POST /api/auth/refresh

- Public (uses refresh token)
- Body: `{ refreshToken?: string }` or HttpOnly cookie `refresh_token`
- Responses
  - 200: `data` = `{ accessToken: string(jwt), refreshToken: string(jwt) }` and rotated cookie
  - 401 invalid/expired/revoked token

### POST /api/auth/logout

- Public (uses refresh token)
- Body: `{ refreshToken?: string }` or HttpOnly cookie `refresh_token`
- Responses
  - 200: `data` = `null`

## Schools (Public)

### GET /api/schools

- Responses
  - 200: `data` = `[{ id: int, name: string, address: string, latitude: number, longitude: number }]`

### GET /api/schools/map

- Responses
  - 200: `data` = `[{ id: int, name: string, address: string, latitude: number, longitude: number, user_count: int }]`

## Admin (Requires Authorization: Bearer accessToken with role ADMIN)

### GET /api/admin/total-schools

- Responses
  - 200: `data` = `{ total: int }`

### GET /api/admin/total-users

- Responses
  - 200: `data` = `{ total: int }`

### GET /api/admin/users-per-school

- Responses
  - 200: `data` = `[{ school_id: int, school_name: string, user_count: int }]`

### GET /api/admin/users

- Query
  - `cursor` (integer, optional, id after which to fetch)
  - `limit` (integer, optional, 1-100, default 20)
  - `schoolId` (integer, optional)
- Responses
  - 200: `data` = `{ users: [{ id: int, full_name: string, email: string, role: "ADMIN"|"USER", school_id: int, school_name: string, created_at: ISO8601 }], nextCursor: int|null }`

## Error Shape

- Validation or operational errors: `{ success: false, message: string, errors?: [{ field: string, message: string }] }`
- Unexpected errors: `{ success: false, message: "An unexpected error occurred. Please try again later." }`
