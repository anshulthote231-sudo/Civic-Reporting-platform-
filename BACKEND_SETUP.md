# MongoDB Backend - Node.js, Express, Mongoose

## Quick Start

### 1. Setup Environment
```bash
cd pccoe_backend
npm install
cp .env.example .env
```

### 2. Configure MongoDB
Edit `.env` and add your MongoDB URI:

**Option A: Local MongoDB**
```
MONGODB_URI=mongodb://localhost:27017/urbandev
```

**Option B: MongoDB Atlas Cloud**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/urbandev?retryWrites=true&w=majority
```

### 3. Run Backend
```bash
# Development with auto-reload
npm run dev

# Production
npm start

# Seed database with sample data
npm run seed
```

### 4. Access Backend
- Server: `http://localhost:5000`
- Health Check: `http://localhost:5000/health`

## Database Models

### User Model
- name, email, password (hashed)
- role (citizen/authority)
- areaCode, department
- timestamps

### Report Model
- title, description, category, severity
- location, coordinates
- citizenId (reference to User)
- status (Pending/Verified/In Progress/Resolved)
- classification, allocation, verification data
- timestamps

### DigitalTwin Model
- cityName, cityCode, description
- coordinates, population, area
- zones (with coordinates)
- topology (roads, buildings, greenSpaces, waterBodies)
- heatmapData array
- metrics (airQuality, waterQuality, etc.)
- reportStats
- timestamps

### Heatmap Model
- cityId (reference to DigitalTwin)
- type (temperature/pollution/flooding/green-cover/traffic)
- intensity array and zones
- timestamps

## API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
GET /api/auth/profile
```

### Citizen Endpoints
```
GET /api/citizen/dashboard
POST /api/citizen/reports
GET /api/citizen/reports
GET /api/citizen/reports/:id
GET /api/citizen/digital-twin/:cityId
GET /api/citizen/cities
```

### Authority Endpoints
```
GET /api/authority/dashboard
GET /api/authority/reports?status=&category=&severity=
POST /api/authority/agents/classification
POST /api/authority/agents/allocation
POST /api/authority/agents/verification
POST /api/authority/agents/analysis
```

## Sample Credentials (After Seeding)

**Citizen**
- Email: `citizen@urbandev.com`
- Password: `password123`

**Authority**
- Email: `authority@urbandev.com`
- Password: `password123`

## Database Initialization

When `SEED_DB=true` in `.env`, the backend automatically:
1. Creates 4 sample users (2 citizens, 2 authorities)
2. Creates 4 sample reports
3. Creates 3 digital twin cities with heatmap data
4. Initializes all collections

## Notes
- All passwords are hashed with bcryptjs
- JWT tokens required for authenticated endpoints
- CORS enabled for frontend communication
- Error handling and validation on all endpoints
