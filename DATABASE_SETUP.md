# 🚀 FutureYou Backend - Database Setup Guide

## What Was Done

### 1. ✅ **MongoDB Integration Implemented**
- Added Mongoose to dependencies (`npm install mongoose`)
- Created MongoDB schema files (`src/db/schemas.ts`)
- Replaced in-memory database with MongoDB-backed layer (`src/db/index.ts`)
- All database functions now return `Promise` (async operations)

### 2. ✅ **Environment Configuration**
- Updated `.env` with `MONGODB_URI=mongodb://localhost:27017/future-you`
- Updated `config/env.ts` to support `MONGODB_URI` and `JWT_SECRET`

### 3. ✅ **Database Collections Created**
The following MongoDB collections are automatically created when the app starts:

```
future-you (database)
├── users
├── dailyhabitlogs (Daily habit logs with timestamps)
├── stresslogs (Stress check-in logs)
├── medicalrecords (Medical documents with AI-extracted data)
├── experiments (Lifestyle experiments)
└── futurescoreshapshots (Score projections)
```

### 4. ✅ **Index Optimization**
Indexes created for fast queries:
- `users`: `id` (unique), `email` (sparse)
- `dailyhabitlogs`: `userId`, `userId+date` compound
- `stresslogs`: `userId`, `userId+timestamp` compound
- `medicalrecords`: `userId`, `userId+eventDate` compound
- `experiments`: `userId`, `userId+status` compound
- `futurescoreshapshots`: `userId+horizonYears+createdAt`

### 5. ✅ **Route Handlers Updated**
Converted to async/await pattern:
- ✅ `authRoutes.ts` - User registration & login
- ✅ `habitsRoutes.ts` - Habit logging & statistics
- ✅ `system/healthRoutes.ts` - Health check with DB stats

### 6. ✅ **Database Connection**
- Auto-connects on server startup
- Connection pooling (min: 2, max: 10)
- Automatic reconnection with error handling
- Health check endpoint shows database status

---

## 🔧 How to Set Up MongoDB

### **Option 1: MongoDB Community (Local Development)**

#### **Windows**
```powershell
# Install MongoDB from: https://www.mongodb.com/try/download/community
# Or use Chocolatey:
choco install mongodb-community

# Start MongoDB service
net start MongoDB

# Verify (mongosh should connect)
mongosh mongodb://localhost:27017
```

#### **macOS**
```bash
# Install via Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify
mongosh mongodb://localhost:27017
```

#### **Linux (Ubuntu/Debian)**
```bash
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongodb

# Verify
mongosh mongodb://localhost:27017
```

---

### **Option 2: Docker (Recommended for Development)**

```bash
# Start MongoDB in Docker
docker run -d \
  --name future-you-mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=future-you \
  mongo:7

# Connect to verify
docker exec -it future-you-mongodb mongosh
```

---

### **Option 3: MongoDB Atlas (Cloud - for Production)**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string: `mongodb+srv://user:password@cluster.mongodb.net/future-you`
4. Update `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/future-you
   ```

---

## 🏃 Running the Backend with Database

### **1. Ensure MongoDB is running**
```bash
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Should return: { ok: 1 }
```

### **2. Start the FutureYou backend**
```bash
cd backend

# Install dependencies (if not done already)
npm install

# Development mode (with auto-reload)
npm run dev

# Production build
npm run build
npm start
```

### **3. Verify database connection**
```bash
# Check health endpoint
curl http://localhost:4000/system/health

# Expected response:
{
  "status": "ok",
  "service": "future-you-backend",
  "timestamp": "2026-02-10T...",
  "database": {
    "connected": true,
    "stats": {
      "users": 0,
      "habitLogs": 0,
      "stressLogs": 0,
      "medicalRecords": 0,
      "experiments": 0,
      "scoreSnapshots": 0
    }
  }
}
```

---

## 🧪 Testing the Database Integration

### **1. Register a new user**
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "id": "user1",
    "email": "test@example.com",
    "password": "password123",
    "age": 28,
    "gender": "male"
  }'

# Returns: { success: true, user: {...}, token: "..." }
```

### **2. Log a habit**
```bash
curl -X POST http://localhost:4000/api/habits/log \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user1",
    "sleepHours": 7,
    "sleepQuality": 4,
    "exerciseFrequency": "moderate",
    "mealQuality": "good"
  }'

# Returns: { success: true, data: {...} }
```

### **3. Check database stats**
```bash
curl http://localhost:4000/system/health | jq .database.stats

# Should show incremented counts
```

---

## 📝 Database Environment Variables

Update `backend/.env` with your MongoDB connection details:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/future-you

# For MongoDB Atlas (replace with your credentials)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/future-you

# Server Config
NODE_ENV=development
PORT=4000

# Auth
JWT_SECRET=your-secret-key-change-in-production

# AI
OPENAI_API_KEY=sk-proj-...
```

---

## 🔄 Database Functions (Async Operations)

All database operations now return Promises. Examples:

```typescript
// Users
const user = await db.createUser(userData);
const user = await db.getUserById("user1");
const user = await db.getUserByEmail("test@email.com");

// Habits
const logs = await db.getDailyHabitLogsByUserId("user1");
const logs = await db.getDailyHabitLogsByUserIdAndDateRange("user1", "2026-01-01", "2026-02-10");
const log = await db.getDailyHabitLogByUserIdAndDate("user1", "2026-02-10");

// Stress
const stressLogs = await db.getStressLogsByUserId("user1");
const stressLogs = await db.getStressLogsByUserIdAndDateRange("user1", "2026-01-01", "2026-02-10");

// Medical
const records = await db.getMedicalRecordsByUserId("user1");
const record = await db.getMedicalRecordById("med-1");

// Experiments  
const experiments = await db.getExperimentsByUserId("user1");
const exp = await db.getExperimentById("exp-1");

// Scores
const snapshots = await db.getFutureScoreSnapshotsByUserId("user1");
const latest = await db.getLatestFutureScoreSnapshot("user1", 5); // 5-year horizon
```

---

## 📊 Database Utilities

### **Get Database Statistics**
```typescript
import { getDatabaseStats } from "./src/db";

const stats = await getDatabaseStats();
// Returns: { users: 5, habitLogs: 42, stressLogs: 28, ... }
```

### **Check Connection Status**
```typescript
import { isDatabaseConnected } from "./src/db";

if (isDatabaseConnected()) {
  console.log("✅ Database connected");
} else {
  console.log("❌ Database not connected");
}
```

### **Clear Database (Development Only)**
```typescript
import { clearDatabase } from "./src/db";

// WARNING: Deletes all data
await clearDatabase();
```

---

## 🚨 Troubleshooting

### **"MongoDB connection failed"**
```
❌ Fix: Make sure MongoDB is running
$ mongosh mongodb://localhost:27017
$ # If fails, start MongoDB service
```

### **"Cannot find module 'mongoose'"**
```
❌ Fix: Install dependencies
$ npm install mongoose
```

### **"ECONNREFUSED 127.0.0.1:27017"**
```
❌ Fix: MongoDB not running
$ # Start MongoDB (see setup above)
$ mongosh
```

### **Port 27017 already in use**
```
❌ Fix: MongoDB already running or port conflict
$ # Kill existing MongoDB
$ npx kill-port 27017
$ # Or use different port
$ MONGODB_URI=mongodb://localhost:27018/future-you npm run dev
```

---

## 📋 Next Steps

After database is running:

1. **Update Remaining Routes** (async migration in progress):
   - `stressRoutes.ts`
   - `experimentRoutes.ts`
   - `medicalRoutes.ts`
   - `insightsRoutes.ts`
   - `simulatorRoutes.ts`

2. **Implement Data Seeding**:
   - Create seed script for test data
   - Populate sample users, habits, experiments

3. **Add Migration System**:
   - Database migrations for schema updates
   - Version control for database changes

4. **Production Setup**:
   - Implement backups (MongoDB Atlas)
   - Set up monitoring & alerting
   - Configure connection pooling
   - Enable authentication & encryption

5. **Performance Optimization**:
   - Profile slow queries
   - Optimize indexes
   - Implement caching layer (Redis)
   - Database query optimization

---

## ✅ Database Readiness Checklist

- [x] MongoDB installed & running
- [x] Mongoose integrated with proper schemas
- [x] All database functions return Promises
- [x] Auth routes updated to async
- [x] Habits routes updated to async
- [x] Health check shows database stats
- [x] Environment variables configured
- [ ] All other routes updated to async
- [ ] Test data seeding implemented
- [ ] Production database setup (Atlas/Cloud)
- [ ] Backup strategy implemented
- [ ] Monitoring & logging enabled

---

## 📞 Support

For MongoDB issues:
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Community Forums](https://community.mongodb.com/)

For FutureYou backend help:
- Check server logs: `console.log` statements in terminal
- Test endpoints: Use Postman or curl
- Check database: `mongosh` interactive shell
