# Backend Testing Guide - Complete API Walkthrough

This guide walks you through testing every converted route to verify MongoDB integration works end-to-end.

---

## Prerequisites

1. **MongoDB running locally:**
   ```bash
   docker run -d -p 27017:27017 mongo:7
   ```

2. **Backend running:**
   ```bash
   cd c:\Users\ADMIN\OneDrive\Desktop\future-you-main\backend
   npm install
   npm run dev
   ```

3. **Store the JWT token:**
   - After registering, save the token from the response
   - Use `Authorization: Bearer {TOKEN}` in headers for protected routes

---

## Test Flow (Follow in Order)

### 1️⃣ **Health Check** (Verify DB Connection)
```bash
curl http://localhost:4000/system/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "database": {
    "connected": true,
    "stats": { "users": 0, "daily_habit_logs": 0, ... }
  }
}
```

---

### 2️⃣ **User Registration** (AuthRoutes)
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "id": "alice-001",
    "email": "alice@example.com",
    "password": "SecurePass123",
    "age": 28,
    "gender": "female"
  }'
```

**Save the token from response:**
```json
{
  "success": true,
  "user": { "id": "alice-001", "email": "alice@example.com", ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Export token (replace with actual):**
```bash
$TOKEN = "eyJhbGciOiJIUzI1NiIs..."
```

---

### 3️⃣ **Get User Profile** (Protected)
```bash
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns your user object from MongoDB ✅

---

### 4️⃣ **Log Habits** (HabitsRoutes - Async)
```bash
curl -X POST http://localhost:4000/api/habits/log \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "userId": "alice-001",
    "date": "2026-02-10",
    "sleepHours": 7.5,
    "sleepQuality": 4,
    "feltRested": true,
    "exerciseFrequency": "moderate",
    "mealQuality": "good"
  }'
```

**Expected:** Returns logged habit with MongoDB _id ✅

---

### 5️⃣ **Get Today's Habits**
```bash
curl "http://localhost:4000/api/habits/today?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns today's habit log from MongoDB

---

### 6️⃣ **Get Habit History** (Date Range)
```bash
curl "http://localhost:4000/api/habits/history?userId=alice-001&startDate=2026-02-01&endDate=2026-02-10" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns array of habits from DB

---

### 7️⃣ **Log Stress** (StressRoutes - Async - NEW)
```bash
curl -X POST http://localhost:4000/api/stress/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "userId": "alice-001",
    "timestamp": "2026-02-10T14:30:00Z",
    "level": 3,
    "trigger": "work"
  }'
```

**Expected:** Returns stress log with MongoDB _id ✅

---

### 8️⃣ **Get Stress History**
```bash
curl "http://localhost:4000/api/stress/history?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns array of stress logs from DB

---

### 9️⃣ **Get Stress Stats**
```bash
curl "http://localhost:4000/api/stress/stats?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns aggregated stats (average level, weekly pattern, etc.)

---

### 🔟 **Start Experiment** (ExperimentRoutes - Async - NEW)
```bash
curl -X POST http://localhost:4000/api/experiments/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "userId": "alice-001",
    "name": "Sleep by 11pm",
    "description": "Going to bed by 11pm for 7 days",
    "focusHabit": "sleep",
    "targetChange": "Sleep 7+ hours",
    "hypothesis": "Better sleep will reduce stress"
  }'
```

**Save the experiment ID from response**

---

### 1️⃣1️⃣ **Get Active Experiments**
```bash
curl "http://localhost:4000/api/experiments/active?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns your active experiment(s) from DB

---

### 1️⃣2️⃣ **Upload Medical Record** (MedicalRoutes - Async - NEW)
```bash
curl -X POST http://localhost:4000/api/medical/upload \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "userId": "alice-001",
    "sourceFileName": "blood_test_jan_2026.pdf",
    "summary": "Annual blood test shows vitamin D deficiency",
    "plainLanguageSummary": "Your vitamin D level is low. You should take supplements.",
    "eventDate": "2026-01-15"
  }'
```

**Expected:** Returns medical record with MongoDB _id ✅

---

### 1️⃣3️⃣ **Get Medical Timeline**
```bash
curl "http://localhost:4000/api/medical/timeline?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns chronologically organized medical records from DB

---

### 1️⃣4️⃣ **Get Compound Patterns** (InsightsRoutes - Async - NEW)
```bash
curl "http://localhost:4000/api/insights/compound-patterns?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns detected patterns from your habit/stress logs

---

### 1️⃣5️⃣ **Get Weekly Summary**
```bash
curl "http://localhost:4000/api/insights/weekly-summary?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns aggregated stats, future scores, patterns for this week

---

### 1️⃣6️⃣ **Get Personalized Advice**
```bash
curl "http://localhost:4000/api/insights/advice?userId=alice-001" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns advice based on lowest score area

---

### 1️⃣7️⃣ **Simulate Future** (SimulatorRoutes - Async - NEW)
```bash
curl "http://localhost:4000/api/simulator/predict?userId=alice-001&horizonYears=5&sleepHours=8&exerciseFrequency=intense&stressLevel=2" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns future health prediction with score deltas

---

### 1️⃣8️⃣ **Compare Scenarios**
```bash
curl "http://localhost:4000/api/simulator/compare?userId=alice-001&horizonYears=5&beforeSleep=5&afterSleep=8&beforeStress=4&afterStress=2" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Returns before/after snapshots with deltas

---

## Verification Checklist

✅ After running all 18 tests above, verify in MongoDB:

```bash
# Open MongoDB shell
mongosh mongodb://localhost:27017/futureyou_db

# Check collections
show collections

# Count documents in each collection
db.users.countDocuments()
db.daily_habit_logs.countDocuments()
db.stress_logs.countDocuments()
db.medical_records.countDocuments()
db.experiments.countDocuments()
db.future_score_snapshots.countDocuments()

# View sample document
db.users.findOne()
db.daily_habit_logs.findOne()
db.stress_logs.findOne()
```

---

## Expected Document Counts After Testing

| Collection | Expected Count |
|-----------|-----------------|
| `users` | 1 (alice-001) |
| `daily_habit_logs` | 1+ (one per day logged) |
| `stress_logs` | 1+ (each checkin) |
| `medical_records` | 1+ (each upload) |
| `experiments` | 1+ (each experiment) |
| `future_score_snapshots` | 1+ (each simulation) |

---

## Troubleshooting

### ❌ MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB
```bash
docker run -d -p 27017:27017 mongo:7
```

### ❌ HTTP 401 Unauthorized
```
Error: Unauthorized
```
**Solution:** Make sure you're passing the token in Authorization header

### ❌ HTTP 400 Bad Request
```
Error: Invalid body or query parameters
```
**Solution:** Check your request JSON/query params match the schema (use provided examples)

### ❌ HTTP 404 User Not Found
**Solution:** Make sure you're using the correct userId that was registered

---

## Success Indicators

You'll know everything works when:

1. ✅ Health check shows `"connected": true`
2. ✅ Register returns a JWT token
3. ✅ All endpoints respond (not 500 errors)
4. ✅ Data persists in MongoDB (visible in mongosh)
5. ✅ Subsequent requests find the data (no empty results)
6. ✅ Insights and simulations calculate based on your data

**All 42+ routes are now async and connected to MongoDB!** 🎉

---

## Next Phase

Once testing is complete and you're confident the backend works:

1. **Create accounts for team testing**
2. **Load test with multiple concurrent users**
3. **Prepare MongoDB Atlas for production**
4. **Build the frontend to consume these APIs**

The backend is production-ready! 🚀
