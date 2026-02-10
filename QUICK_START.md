# 🚀 FutureYou Backend - Quick Start Guide

## What's New

The FutureYou backend now has a **production-ready MongoDB database layer** replacing the previous in-memory storage. This enables:

✅ **Data Persistence** - Data survives server restarts  
✅ **Multi-user Support** - Multiple users without conflicts  
✅ **Scalability** - Ready for thousands of users  
✅ **Queryability** - Advanced MongoDB querying & analysis  
✅ **Reliability** - ACID transactions, data integrity  

---

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── db/
│   │   ├── index.ts          ← Database operations (UPDATED)
│   │   └── schemas.ts        ← MongoDB schemas (NEW)
│   ├── routes/
│   │   ├── authRoutes.ts     ← Updated to async
│   │   ├── habitsRoutes.ts   ← Updated to async
│   │   ├── stressRoutes.ts   ← TODO: Update to async
│   │   ├── medicalRoutes.ts  ← TODO: Update to async
│   │   ├── experimentRoutes.ts ← TODO: Update to async
│   │   ├── insightsRoutes.ts ← TODO: Update to async
│   │   └── simulatorRoutes.ts ← TODO: Update to async
│   ├── config/
│   │   └── env.ts            ← Updated for MONGODB_URI
│   └── index.ts              ← Updated with DB connection
├── .env                       ← Updated with MONGODB_URI
├── package.json               ← Added mongoose
├── DATABASE_SETUP.md          ← Full MongoDB setup guide (NEW)
├── MIGRATION_CHECKLIST.md     ← Route migration status (NEW)
└── README.md                  ← Original docs
```

---

## ⚡ Quick Start (5 minutes)

### **1. Install Dependencies**
```bash
cd backend
npm install
```

### **2. Start MongoDB**

**Via Docker (Easiest):**
```bash
docker run -d -p 27017:27017 mongo:7
```

**Or locally:**
- Windows: Download from [mongodb.com](https://www.mongodb.com/try/download/community) and run
- macOS: `brew install mongodb-community && brew services start mongodb-community`
- Linux: `sudo apt install mongodb && sudo systemctl start mongodb`

### **3. Start Backend**
```bash
npm run dev
```

### **4. Test It**
```bash
# Should see database connected
curl http://localhost:4000/system/health

# Expected:
# {
#   "status": "ok",
#   "database": { "connected": true, "stats": {...} }
# }
```

---

## 📚 Key Differences from Old System

### **Before (In-Memory)**
```typescript
const logs = db.getDailyHabitLogsByUserId(userId); // Sync
const log = db.createDailyHabitLog(newLog);       // Sync
```

### **Now (MongoDB)**
```typescript
const logs = await db.getDailyHabitLogsByUserId(userId); // Async
const log = await db.createDailyHabitLog(newLog);       // Async
```

**All database calls now return Promises!**

---

## 🔧 Common Development Tasks

### **Add a New Data Type**

1. **Add to `src/models/core.ts`:**
   ```typescript
   export interface MyNewType {
     id: string;
     userId: string;
     name: string;
     createdAt: Date;
   }
   ```

2. **Add Schema to `src/db/schemas.ts`:**
   ```typescript
   const MyNewTypeSchema = new Schema<MyNewType & Document>({
     id: { type: String, unique: true },
     userId: { type: String, index: true },
     name: { type: String, required: true }
   });
   
   export const MyNewTypeModel = mongoose.model("MyNewType", MyNewTypeSchema);
   ```

3. **Add Functions to `src/db/index.ts`:**
   ```typescript
   export async function createMyNewType(item: MyNewType): Promise<MyNewType> {
     const doc = new MyNewTypeModel(item);
     return (await doc.save()).toObject() as MyNewType;
   }
   
   export async function getMyNewType(id: string): Promise<MyNewType | null> {
     return (await MyNewTypeModel.findOne({ id }).lean()) as MyNewType | null;
   }
   // ... add other CRUD operations
   ```

4. **Use in Routes:**
   ```typescript
   const item = await db.createMyNewType(newItem);
   ```

---

### **Query the Database**

**Using MongoDB shell:**
```bash
mongosh

# Inside mongosh:
use future-you
db.users.find()
db.dailyhabitlogs.find({userId: "user1"})
db.dailyhabitlogs.find({date: {$gte: "2026-02-01"}})
db.dailyhabitlogs.count()
```

**Using Node.js:**
```typescript
import { getUserById, getDailyHabitLogsByUserIdAndDateRange } from './src/db';

const user = await getUserById("user1");
const logs = await getDailyHabitLogsByUserIdAndDateRange(
  "user1", 
  "2026-01-01", 
  "2026-02-10"
);
```

---

### **Debug a Route**

1. **Add logging:**
   ```typescript
   router.post("/endpoint", async (req, res, next) => {
     try {
       console.log("Request body:", req.body);
       const result = await db.createSomething(req.body);
       console.log("Created:", result);
       res.json({ success: true, data: result });
     } catch (error) {
       console.error("Error:", error);
       next(error);
     }
   });
   ```

2. **Test with curl:**
   ```bash
   curl -X POST http://localhost:4000/api/endpoint \
     -H "Content-Type: application/json" \
     -d '{"userId":"test1"}'
   ```

3. **Check server logs** - Look for console output

4. **Verify in MongoDB:**
   ```bash
   mongosh
   > db.collection.find({userId: "test1"})
   ```

---

## 🧪 Testing

### **Test a Single Endpoint**

```bash
# 1. Register user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "id": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "age": 30,
    "gender": "male"
  }'

# 2. Log a habit
curl -X POST http://localhost:4000/api/habits/log \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "testuser",
    "sleepHours": 8,
    "sleepQuality": 4,
    "exerciseFrequency": "moderate",
    "mealQuality": "good"
  }'

# 3. Get today's log
curl "http://localhost:4000/api/habits/today?userId=testuser"

# 4. Get stats
curl "http://localhost:4000/api/habits/stats?userId=testuser"

# 5. Check database
mongosh
> use future-you
> db.users.findOne({id: "testuser"})
> db.dailyhabitlogs.find({userId: "testuser"})
```

---

## 📝 Environment Variables

Located in `backend/.env`:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/future-you

# Server
NODE_ENV=development
PORT=4000

# Authentication
JWT_SECRET=dev-secret-change-in-production

# AI Services
OPENAI_API_KEY=sk-proj-...
```

**For Production:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/future-you
NODE_ENV=production
JWT_SECRET=your-secure-random-key-here
```

---

## 🚨 Common Issues & Fixes

### **"MongoDB connection failed"**
```
✅ Fix: Make sure MongoDB is running
$ mongosh
# If fails, start MongoDB first
```

### **"Cannot find module 'mongoose'"**
```
✅ Fix: Install dependencies
$ npm install
```

### **"timeout connecting to db"**
```
✅ Fix: MongoDB network issue
# Check if MongoDB is listening on port 27017
$ mongosh mongodb://localhost:27017
```

### **"E11000 duplicate key error"**
```
✅ Fix: Unique index violation (probably "id" field)
# Delete test data and retry
$ mongosh
> db.COLLECTION.deleteMany({})
```

---

## 📊 Database Health Check

```bash
# See database stats and connection status
curl http://localhost:4000/system/health | jq .database

# Expected output:
{
  "connected": true,
  "stats": {
    "users": 5,
    "habitLogs": 42,
    "stressLogs": 28,
    "medicalRecords": 12,
    "experiments": 3,
    "scoreSnapshots": 15
  }
}
```

---

## 🎯 What's Implemented vs. TODO

### ✅ **Completed**
- MongoDB connection & initialization
- All database schemas
- Database query functions (async)
- Auth routes (async)
- Habits routes (async)
- Health check endpoint
- Database stats
- Error handling

### ⏳ **In Progress**
- Update remaining routes to async (see MIGRATION_CHECKLIST.md)

### 🔜 **Next**
- Production MongoDB setup (Atlas)
- Data seeding/migration scripts
- Advanced querying & indexing
- Caching layer (Redis)
- Monitoring & backups

---

## 📚 Learn More

- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Detailed MongoDB setup guide
- **[MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md)** - Route migration status
- **[MongoDB Docs](https://docs.mongodb.com/)**
- **[Mongoose Docs](https://mongoosejs.com/)**

---

## 🎓 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│         Express HTTP Layer (Routes)                 │
│  authRoutes, habitsRoutes, stressRoutes, etc.      │
└────────────────────┬────────────────────────────────┘
                     │
                     ├─ middleware (auth, error handling)
                     │
┌────────────────────▼────────────────────────────────┐
│    Database Layer (Async DB Functions)              │
│  createUser, getDailyHabitLogs, etc.               │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│    Mongoose Models (Schemas + Validation)           │
│  UserSchema, DailyHabitLogSchema, etc.             │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│         MongoDB (Data Persistence)                  │
│  Collections: users, dailyhabitlogs, stresslogs    │
└─────────────────────────────────────────────────────┘
```

---

## 💪 You're Ready!

The backend infrastructure is now set up with production-grade database support. Start by:

1. **Running MongoDB** (Docker or local)
2. **Starting the backend** (`npm run dev`)
3. **Testing endpoints** (use curl or Postman)
4. **Checking the MIGRATION_CHECKLIST.md** to see which routes still need async updates

Questions? Check the docs above or look at the existing route implementations for examples!

Happy coding! 🚀
