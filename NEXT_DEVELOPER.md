# 📋 Remaining Work - Action Plan for Next Developer

## Overview

**Current Status:** Database infrastructure complete ✅  
**Remaining Work:** Update 5 route files to use async database calls  
**Effort:** ~2-3 hours total  
**Difficulty:** Easy (straightforward pattern)

---

## 🎯 What Needs to be Done

Two simple tasks:
1. Convert route handlers to `async`
2. Add `await` to database calls

That's it! No complex logic changes needed.

---

## 📋 Tasks in Order

### **Task 1: stressRoutes.ts**
**Estimated Time:** 30 minutes  
**Difficulty:** Easy  
**File:** `backend/src/routes/stressRoutes.ts`

**What to change:**
```typescript
// Add async to all route handlers:
router.post("/checkin", async (req, res, next) => {
//                       ^^^^^

// Add await to all db calls:
const result = await db.createStressLog(newLog);
//              ^^^^^
```

**Functions to update:**
- `router.post("/checkin")` - createStressLog
- `router.get("/history")` - getStressLogsByUserId, getStressLogsByUserIdAndDateRange
- `router.get("/stats")` - getStressLogsByUserIdAndDateRange, getStressLogsByUserId (from other service)
- Any others in that file

**Testing:**
```bash
# Register user (or reuse existing)
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"id":"stress_test","email":"stress@test.com","password":"pass123","age":25,"gender":"male"}'

# Log stress
curl -X POST http://localhost:4000/api/stress/checkin \
  -H "Content-Type: application/json" \
  -d '{"userId":"stress_test","level":4,"trigger":"work"}'

# Get history
curl "http://localhost:4000/api/stress/history?userId=stress_test"

# Verify in DB
mongosh
> db.stresslogs.find({userId: "stress_test"})
```

---

### **Task 2: experimentRoutes.ts**
**Estimated Time:** 45 minutes  
**Difficulty:** Easy  
**File:** `backend/src/routes/experimentRoutes.ts`

**What to change:** (Same pattern as above)
```typescript
router.post("/start", async (req, res, next) => {
//                     ^^^^^
  const exp = await db.createExperiment(experiment);
//             ^^^^^
```

**Functions to update:**
- `router.post("/start")` - createExperiment
- `router.get("/list")` - getExperimentsByUserId
- `router.get("/:id")` - getExperimentById
- `router.post("/:id/complete")` - updateExperiment, getExperimentById
- `router.get("/suggestions")` - getExperimentsByUserId

**Testing:**
```bash
# Start experiment
curl -X POST http://localhost:4000/api/experiments/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"stress_test","name":"Try 8 hours sleep","description":"Sleep 8h daily","focusHabit":"sleep","targetChange":"Sleep more","hypothesis":"Will feel better","startDate":"2026-02-10"}'

# Get experiments
curl "http://localhost:4000/api/experiments/list?userId=stress_test"

# Verify in DB
mongosh
> db.experiments.find({userId: "stress_test"})
```

---

### **Task 3: medicalRoutes.ts**
**Estimated Time:** 45 minutes  
**Difficulty:** Medium (file uploads)  
**File:** `backend/src/routes/medicalRoutes.ts`

**What to change:** (Same async/await pattern)

**Functions to update:**
- `router.post("/upload")` - createMedicalRecord
- `router.post("/upload-file")` - File handling + aiMedicalService (may already be async)
- `router.get("/timeline")` - getMedicalRecordsByUserId
- `router.get("/:recordId")` - getMedicalRecordById
- `router.get("/timeline/export")` - getMedicalRecordsByUserId
- `router.post("/timeline/share")` - getMedicalRecordsByUserId

**Testing:**
```bash
# Create medical record
curl -X POST http://localhost:4000/api/medical/upload \
  -H "Content-Type: application/json" \
  -d '{"userId":"stress_test","summary":"Blood test","plainLanguageSummary":"Normal results","sourceFileName":"test.pdf"}'

# Get timeline
curl "http://localhost:4000/api/medical/timeline?userId=stress_test"

# Verify in DB
mongosh
> db.medicalrecords.find({userId: "stress_test"})
```

---

### **Task 4: insightsRoutes.ts**
**Estimated Time:** 45 minutes  
**Difficulty:** Medium (pattern detection services)  
**File:** `backend/src/routes/insightsRoutes.ts`

**What to change:** (Async/await pattern)

**Functions to update:**
- `router.get("/compound-patterns")` - getStressLogsByUserId, getDailyHabitLogsByUserId
- `router.get("/weekly-summary")` - getDailyHabitLogsByUserId, getStressLogsByUserId
- `router.get("/advice")` - getDailyHabitLogsByUserId, getMedicalRecordsByUserId
- `router.get("/patterns-v2")` - Various db functions
- Other recommendation endpoints

**Note:** Pattern detection services may already be sync-friendly. Check if they expect arrays or Promises.

**Testing:**
```bash
# Get insights (after logging some data)
curl "http://localhost:4000/api/insights/weekly-summary?userId=stress_test"

# Get patterns
curl "http://localhost:4000/api/insights/patterns-v2?userId=stress_test"

# Verify data retrieved correctly in logs
```

---

### **Task 5: simulatorRoutes.ts**
**Estimated Time:** 30 minutes  
**Difficulty:** Easy  
**File:** `backend/src/routes/simulatorRoutes.ts`

**What to change:** (Async/await pattern)

**Functions to update:**
- `router.post("/simulate")` - getMedicalRecordsByUserId, getDailyHabitLogsByUserId
- `router.post("/predict")` - Same functions
- `router.post("/compare")` - Same functions

**Testing:**
```bash
# Simulate future
curl -X POST http://localhost:4000/api/simulator/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"stress_test",
    "horizonYears":5,
    "habitsWindow":{"habits":[{"date":"2026-02-10","sleepHours":7}],"stress":[]},
    "medicalRecords":[]
  }'

# Should return future score predictions
```

---

## 🛠️ How to Execute Each Task

### **Step 1: Open the file**
```bash
cd backend
code src/routes/stressRoutes.ts
```

### **Step 2: Find all route handlers**
Look for pattern:
```typescript
router.post("/endpoint", (req, res, next) => {
router.get("/endpoint", (req, res, next) => {
```

### **Step 3: Add `async` keyword**
```typescript
router.post("/endpoint", async (req, res, next) => {
//                        ^^^^^
```

### **Step 4: Find all db function calls**
Look for pattern:
```typescript
const result = db.someFunction(params);
```

### **Step 5: Add `await`**
```typescript
const result = await db.someFunction(params);
//             ^^^^^
```

### **Step 6: Test the route**
Use curl (see examples above)

### **Step 7: Verify data in MongoDB**
```bash
mongosh
> use future-you
> db.COLLECTION.find({userId: "test_user"})
```

---

## 📝 Complete Example

### **Before:**
```typescript
router.post("/test", (req, res, next) => {
  try {
    const validated = schema.parse(req.body);
    const existing = db.getSomething(validated.id);
    
    if (existing) {
      const updated = db.updateSomething(existing.id, updates);
      return res.json({ success: true, data: updated });
    }
    
    const created = db.createSomething(newData);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});
```

### **After:**
```typescript
router.post("/test", async (req, res, next) => {
  try {
    const validated = schema.parse(req.body);
    const existing = await db.getSomething(validated.id);
    
    if (existing) {
      const updated = await db.updateSomething(existing.id, updates);
      return res.json({ success: true, data: updated });
    }
    
    const created = await db.createSomething(newData);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});
```

**Changes made:**
1. Added `async` after `(req, res, next)`
2. Added `await` before every `db.` call
3. Everything else stays the same!

---

## ✅ Quality Checklist for Each Task

Before marking complete:
- [ ] Handler function has `async` keyword
- [ ] All `db.*()` calls have `await`
- [ ] No missing `await` keywords (check CloudFlare/TypeScript for errors)
- [ ] Route tested with curl
- [ ] Data verified in MongoDB
- [ ] No new console errors
- [ ] Error handling still works (throw error → next(error))

---

## 🧪 Master Testing Checklist

After all 5 tasks complete:

```bash
# 1. Start backend
npm run dev

# 2. Check database connection
curl http://localhost:4000/system/health

# 3. Create test user
curl -X POST http://localhost:4000/api/auth/register ...

# 4. Test each route type
curl -X POST http://localhost:4000/api/stress/checkin ...
curl -X POST http://localhost:4000/api/habits/log ...
curl -X POST http://localhost:4000/api/experiments/start ...
curl -X POST http://localhost:4000/api/medical/upload ...
curl http://localhost:4000/api/insights/weekly-summary ...
curl -X POST http://localhost:4000/api/simulator/simulate ...

# 5. Verify all data in database
mongosh
> db.users.count()
> db.stresslogs.count()
> db.dailyhabitlogs.count()
> db.experiments.count()
> db.medicalrecords.count()

# 6. Restart server - data should persist
# Ctrl+C, then npm run dev

# 7. Check data still there
curl http://localhost:4000/api/habits/history?userId=test_user
```

---

## 📞 If You Get Stuck

### **"Cannot find module 'mongoose'"**
```bash
npm install
```

### **"TypeError: Cannot use await outside async function"**
- Missing `async` keyword on handler
- Add it: `async (req, res, next) => {`

### **"Error: setTimeout(...)"**
- Probably an issue with await syntax
- Double check all db calls have `await`

### **"ECONNECTED mongodb://localhost:27017"**
- MongoDB not running
- Start it: `docker run -d -p 27017:27017 mongo:7`

### **"E11000 duplicate key error"**
- ID already exists in database
- Use new test user: `"id": "test123"`

### **Data not saving**
- Missing `await` on create/update calls
- Check MongoDB: `mongosh > db.collection.find()`

---

## ⏱️ Time Estimates

| Task | Files | Time | Difficulty |
|------|-------|------|------------|
| stressRoutes | 1 | 30 min | Easy |
| experimentRoutes | 1 | 45 min | Easy |
| medicalRoutes | 1 | 45 min | Medium |
| insightsRoutes | 1 | 45 min | Medium |
| simulatorRoutes | 1 | 30 min | Easy |
| **Testing & Verification** | - | 30 min | Easy |
| **Total** | **5 files** | **3.5 hours** | **Mostly Easy** |

---

## 🎓 References

- **MongoDB Connection:** See `src/db/index.ts` line 1-50
- **Schema Examples:** See `src/db/schemas.ts`
- **Route Example (Auth):** See `src/routes/authRoutes.ts` (already converted!)
- **Route Example (Habits):** See `src/routes/habitsRoutes.ts` (already converted!)

---

## 🚀 What Happens After

Once all routes are async:
1. Backend will be fully production-ready
2. All data persists in MongoDB
3. Multi-user support works correctly
4. Ready for frontend integration
5. Can begin planning deployment

---

## 📋 Tracking Progress

```
TASKS COMPLETED: 0/5

[ ] Task 1: stressRoutes.ts
[ ] Task 2: experimentRoutes.ts
[ ] Task 3: medicalRoutes.ts
[ ] Task 4: insightsRoutes.ts
[ ] Task 5: simulatorRoutes.ts

VERIFICATION: [ ] All endpoints tested
              [ ] All data saved to MongoDB
              [ ] No console errors
```

---

**Start with Task 1 (stressRoutes) - it's the easiest! 🚀**
