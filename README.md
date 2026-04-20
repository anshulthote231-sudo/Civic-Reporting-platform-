# Backend

Backend service for a civic reporting and urban climate response platform. This API lets citizens submit location-based urban issue reports, while authority users review incidents, trigger operational workflows, and inspect city-level digital twin data stored in MongoDB.

The project is built with `Node.js`, `Express`, `MongoDB`, and `Mongoose`, and uses JWT-based role authorization for two user types:

- `citizen`: creates and tracks reports
- `authority`: reviews reports and runs authority-side workflows

## What This Project Does

This backend supports a smart-city style workflow where:

1. Citizens register or log in.
2. Citizens submit reports for issues such as flooding, pollution, waste, or infrastructure damage.
3. Authorities access dashboards and filtered report queues.
4. Authorities trigger classification, allocation, verification, and analysis endpoints.
5. Citizens can inspect their own report history and available digital twin city data.

Despite the "agent" naming in some routes, the current implementation uses mocked business logic and computed responses, not external AI services.

## Tech Stack

- `Express 4`
- `MongoDB + Mongoose`
- `JWT` authentication with `jsonwebtoken`
- `bcryptjs` for password hashing
- `cors` for frontend integration
- `dotenv` for runtime configuration
- `nodemon` for local development

## Project Structure

```text
backend/
|-- middleware/
|   `-- auth.js
|-- models/
|   |-- DigitalTwin.js
|   |-- Heatmap.js
|   |-- Report.js
|   `-- User.js
|-- routes/
|   |-- auth.js
|   |-- authority.js
|   `-- citizen.js
|-- scripts/
|   `-- seed.js
|-- config.js
|-- db.js
|-- server.js
`-- .env.example
```

## Runtime Overview

- Entry point: `server.js`
- Default port: `5000`
- Health check: `GET /health`
- Base API groups:
  - `/api/auth`
  - `/api/citizen`
  - `/api/authority`

The server:

- loads environment variables with `dotenv`
- connects to MongoDB on startup
- enables JSON and URL-encoded request parsing
- enables CORS for the configured frontend origin
- can optionally seed demo data when `SEED_DB=true`

## Environment Variables

Copy `.env.example` to `.env` and adjust values for your environment.

| Variable | Required | Default | Purpose |
|---|---|---:|---|
| `PORT` | No | `5000` | HTTP port used by Express |
| `NODE_ENV` | No | `development` | Runtime mode |
| `MONGODB_URI` | Yes | `mongodb://localhost:27017/urbandev` | MongoDB connection string |
| `JWT_SECRET` | Yes | fallback exists but should not be used in production | Secret used to sign JWT tokens |
| `JWT_EXPIRE` | No | `7d` | JWT expiry window |
| `FRONTEND_URL` | No | `http://localhost:3000` | Allowed CORS origin |
| `SEED_DB` | No | unset | When `true`, seeds demo users and reports during startup |
| `SMTP_HOST` | No | none | Reserved for future email integration |
| `SMTP_PORT` | No | none | Reserved for future email integration |
| `SMTP_USER` | No | none | Reserved for future email integration |
| `SMTP_PASS` | No | none | Reserved for future email integration |

### Example `.env`

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/urbandev
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
SEED_DB=false
```

## Installation

```bash
npm install
```

## Running the Server

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

### Seed Demo Data Manually

```bash
npm run seed
```

## Database Seeding

The seed script in `scripts/seed.js` currently creates:

- 4 demo users
- 4 sample reports

It clears existing `users` and `reports` collections before inserting sample data.

It does not currently seed `DigitalTwin` or `Heatmap` documents.

### Demo Credentials

All seeded users use the password `password123`.

| Role | Email |
|---|---|
| Citizen | `citizen@urbandev.com` |
| Citizen | `citizen2@urbandev.com` |
| Authority | `authority@urbandev.com` |
| Authority | `admin@urbandev.com` |

## Authentication and Authorization

The API uses bearer tokens in the `Authorization` header.

```http
Authorization: Bearer <jwt_token>
```

Role checks are enforced in middleware:

- `authenticateToken`: verifies the JWT
- `authorizeCitizen`: allows only `citizen`
- `authorizeAuthority`: allows only `authority`

## API Reference

### Health

#### `GET /health`

Basic readiness endpoint.

Response:

```json
{
  "status": "Backend is running"
}
```

### Authentication Routes

#### `POST /api/auth/register`

Register a new user.

Request body:

```json
{
  "name": "Amit mishra",
  "email": "Amit@example.com",
  "password": "strongpassword",
  "role": "citizen"
}
```

Successful response:

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "name": "Anil Kumar",
    "email": "Anil@example.com",
    "role": "citizen"
  },
  "token": "jwt_token"
}
```

Notes:

- `role` must be either `citizen` or `authority`
- duplicate emails return `409`

#### `POST /api/auth/login`

Authenticate a user and return a JWT.

Request body:

```json
{
  "email": "citizen@urbandev.com",
  "password": "password123"
}
```

Successful response:

```json
{
  "message": "Login successful",
  "user": {
    "id": "user_id",
    "name": "Ayush Citizen",
    "email": "citizen@urbandev.com",
    "role": "citizen",
    "areaCode": null,
    "department": null
  },
  "token": "jwt_token"
}
```

#### `GET /api/auth/profile`

Returns the authenticated user profile using the bearer token.

Production note:

- this route exists, but the current implementation is incomplete because it references `jwt` and `config` without importing them
- if you plan to rely on this endpoint, fix the route before production deployment

#### Debug-only routes present in the codebase

These routes exist under `/api/auth` and should be removed or disabled in production:

- `GET /api/auth/debug/users`
- `POST /api/auth/debug/create-demo-user`

### Citizen Routes

All citizen routes require:

- valid bearer token
- authenticated user role: `citizen`

#### `GET /api/citizen/dashboard`

Returns dashboard metrics for the logged-in citizen, including:

- report counts by status
- recent reports
- up to 3 digital twin city documents

#### `POST /api/citizen/reports`

Create a new citizen report.

Request body:

```json
{
  "title": "Waterlogging near bus stop",
  "description": "Road remains flooded after rainfall and traffic is blocked.",
  "category": "flooding",
  "severity": "high",
  "location": "Sector 4 bus stop",
  "coordinates": {
    "latitude": 18.5204,
    "longitude": 73.8567,
    "address": "Sector 4, Pune",
    "accuracy": 15
  },
  "mediaUrls": {
    "images": ["https://example.com/image-1.jpg"],
    "videos": []
  }
}
```

Supported `category` values:

- `flooding`
- `pollution`
- `waste`
- `infrastructure`
- `green-space`
- `other`

Supported `severity` values:

- `low`
- `medium`
- `high`
- `critical`

#### `GET /api/citizen/reports`

Returns all reports created by the authenticated citizen, sorted by newest first.

#### `GET /api/citizen/reports/:id`

Returns one report if it belongs to the authenticated citizen.

Possible auth outcomes:

- `404` if report does not exist
- `403` if the report belongs to another user

#### `GET /api/citizen/digital-twin/:cityId`

Returns:

- one `DigitalTwin` document by MongoDB `_id`
- all `Heatmap` documents linked to that city

#### `GET /api/citizen/cities`

Returns all digital twin city documents.

### Authority Routes

All authority routes require:

- valid bearer token
- authenticated user role: `authority`

#### `GET /api/authority/dashboard`

Returns authority dashboard data:

- total reports
- pending reports
- verified reports
- resolved reports
- top 5 critical reports
- 10 most recent reports

#### `GET /api/authority/reports`

Returns all reports with optional filtering.

Supported query parameters:

- `status`
- `category`
- `severity`

Example:

```http
GET /api/authority/reports?status=Pending%20Review&severity=critical
```

#### `POST /api/authority/agents/classification`

Marks selected reports as verified and attaches generated classification metadata.

Request body:

```json
{
  "reportIds": ["report_id_1", "report_id_2"]
}
```

Effect:

- sets report `status` to `Verified`
- adds a `classification` object

#### `POST /api/authority/agents/allocation`

Attaches allocation metadata to selected reports.

Request body:

```json
{
  "reportIds": ["report_id_1"],
  "areaCode": "AREA-001",
  "budget": "50000 INR"
}
```

Effect:

- stores allocation budget
- stores a static resource list
- stores a static delivery timeline

#### `POST /api/authority/agents/verification`

Marks selected reports as resolved and attaches verification evidence metadata.

Request body:

```json
{
  "reportIds": ["report_id_1", "report_id_2"]
}
```

Effect:

- sets report `status` to `Resolved`
- adds a `verification` object

#### `POST /api/authority/agents/analysis`

Builds an aggregated report summary across all reports.

Response includes:

- totals by category
- totals by severity
- totals by status
- static trend indicators

## Data Models

### `User`

Core fields:

- `name`
- `email`
- `password`
- `role`
- `areaCode`
- `department`
- `phone`
- `avatar`
- `isActive`
- `lastLogin`
- timestamps

### `Report`

Core fields:

- `title`
- `description`
- `category`
- `severity`
- `location`
- `coordinates`
- `mediaUrls`
- `citizenId`
- `status`
- `classification`
- `allocation`
- `verification`
- `images`
- `attachments`
- timestamps

Status lifecycle currently supported in the schema:

- `Pending Review`
- `Verified`
- `In Progress`
- `Resolved`

### `DigitalTwin`

Core fields:

- `cityName`
- `cityCode`
- `description`
- `coordinates`
- `population`
- `area`
- `zones`
- `topology`
- `heatmapData`
- `metrics`
- `reportStats`
- timestamps

### `Heatmap`

Core fields:

- `cityId`
- `type`
- `intensity`
- `zones`
- `timestamp`
- timestamps

Supported heatmap types:

- `temperature`
- `pollution`
- `flooding`
- `green-cover`
- `traffic`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the server with `nodemon` |
| `npm start` | Start the server with Node.js |
| `npm run seed` | Seed demo users and reports |

## Example Local Workflow

1. Create `.env`.
2. Set `MONGODB_URI` and `JWT_SECRET`.
3. Run `npm install`.
4. Run `npm run seed`.
5. Start the API with `npm run dev`.
6. Log in using a seeded demo account.
7. Call protected routes with `Authorization: Bearer <token>`.

## Production Considerations

- replace the fallback `JWT_SECRET` with a strong secret
- set `NODE_ENV=production`
- restrict `FRONTEND_URL` to the real frontend origin
- disable `SEED_DB` in production
- remove debug auth routes before deploying publicly
- add request validation for all route payloads
- add rate limiting, logging, and centralized monitoring
- fix the `/api/auth/profile` implementation before depending on it
- add automated tests before production rollout
- review the current "agent" routes if real AI or workflow orchestration is expected

## Known Limitations in Current Code

- no file upload pipeline is wired into the report creation route, even though `multer` is installed
- no pagination is implemented for report listings
- no refresh token or session revocation flow exists
- no automated tests are included in this repository
- the seed script does not populate digital twin or heatmap collections

## Default API Base URL

Local development base URL:

```text
http://localhost:5000
```
