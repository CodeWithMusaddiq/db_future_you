# 📋 Database Migration Progress & Remaining Tasks

## ✅ Completed

### Core Infrastructure
- [x] Mongoose package installed
- [x] MongoDB schemas for all models (src/db/schemas.ts)
- [x] MongoDB database layer (src/db/index.ts)
- [x] Database connection initialization
- [x] Environment configuration for MONGODB_URI
- [x] Health check endpoint with database stats
- [x] All database functions converted to async/await

### Routes Updated to Async
- [x] `src/routes/authRoutes.ts` - Register, Login, Get Profile
- [x] `src/routes/habitsRoutes.ts` - Log, Get stats, Streaks
- [x] `src/routes/system/healthRoutes.ts` - Health check

---

## ⏳ Remaining Routes to Update

The following routes still use sync database calls and need async conversion:

### 1. **stressRoutes.ts**
**Currently** uses these sync calls:
```typescript
createStressLog(), getStressLogsByUserId(), getStressLogsByUserIdAndDateRange()
```

**Needed changes**: Add `async` to all route handlers, use `await` for db calls

### 2. **experimentRoutes.ts**
**Currently** uses these sync calls:
```typescript
getExperimentsByUserId(), getExperimentById(), createExperiment(), updateExperiment()
```

**Needed changes**: Convert all handlers to async, fix db call patterns

### 3. **medicalRoutes.ts**
**Currently** uses these sync calls:
```typescript
createMedicalRecord(), getMedicalRecordsByUserId(), getMedicalRecordById(), updateMedicalRecord()
```

**Needed changes**: Make async, handle file upload async, AI service calls

### 4. **insightsRoutes.ts**
**Currently** uses these sync calls:
```typescript
getDailyHabitLogsByUserId(), getStressLogsByUserId(), getExperimentsByUserId()
```

**Needed changes**: Convert to async, update pattern detection services

### 5. **simulatorRoutes.ts**
**Currently** uses these sync calls:
```typescript
getMedicalRecordsByUserId(), getDailyHabitLogsByUserId(), getExperimentsByUserId()
```

**Needed changes**: Make user data fetching async

### 6. **healthRoutes.ts** (in routes, not system)
If exists, convert any remaining sync calls

---

## 🔧 How to Update Each Route

### **Template for Converting a Route Handler**

**BEFORE (Sync):**
```typescript
router.post("/endpoint", (req, res, next) => {
  try {
    const logs = db.getDailyHabitLogsByUserId(userId);
    const result = db.createDailyHabitLog(newLog);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
```

**AFTER (Async):**
```typescript
router.post("/endpoint", async (req, res, next) => {
  try {
    const logs = await db.getDailyHabitLogsByUserId(userId);
    const result = await db.createDailyHabitLog(newLog);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
```

**Key Changes:**
1. Add `async` keyword to handler function
2. Add `await` before every `db.*()` call
3. That's it! Errors automatically caught by Express error handler

---

## 📝 Step-by-Step Update Instructions

### For Each Route File:

1. **Find all route handlers:**
   ```bash
   grep -n "router\.\(get\|post\|put\|delete\)(" src/routes/filename.ts
   ```

2. **Add `async` to each handler:**
   ```typescript
   // Before:
   router.get("/path", (req, res, next) => {
   
   // After:
   router.get("/path", async (req, res, next) => {
   ```

3. **Add `await` to db calls:**
   ```typescript
   // Before:
   const data = db.getStressLogsByUserId(userId);
   
   // After:
   const data = await db.getStressLogsByUserId(userId);
   ```

4. **Test the endpoint:**
   ```bash
   curl -X POST http://localhost:4000/api/path \
     -H "Content-Type: application/json" \
     -d '{"key": "value"}'
   ```

---

## 🎯 Priority Order

### **High Priority** (Most used)
1. `stressRoutes.ts` - Stress logging is core feature
2. `medicalRoutes.ts` - Medical file uploads critical
3. `experimentRoutes.ts` - Action Lab is key product feature

### **Medium Priority**
4. `insightsRoutes.ts` - Analytics & pattern detection
5. `simulatorRoutes.ts` - Future predictions

### **Low Priority** (If exists)
6. Other utility routes

---

## ✨ Expected Result After Updates

Once all routes are migrated:

1. ✅ All user data persists in MongoDB
2. ✅ Multi-user support works correctly  
3. ✅ Historical data is preserved between server restarts
4. ✅ Concurrent requests handled safely
5. ✅ Database scales with more data
6. ✅ Ready for production deployment

---

## 🧪 Testing After Updates

For each updated route:

```bash
# 1. Create test user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"id":"test1","email":"test@test.com","password":"pass123","age":25,"gender":"male"}'

# 2. Test the route (replace endpoint)
curl -X POST http://localhost:4000/api/ENDPOINT \
  -H "Content-Type: application/json" \
  -d '{"userId":"test1",...}'

# 3. Verify data saved to MongoDB
mongosh
> use future-you
> db.COLLECTIONNAME.find({userId: "test1"})

# 4. Restart server and verify data persists
# Ctrl+C to stop, npm run dev to restart
```

---

## 📊 Migration Checklist

### Routes Status
- [ ] stressRoutes.ts - async conversion complete
- [ ] experimentRoutes.ts - async conversion complete
- [ ] medicalRoutes.ts - async conversion complete
- [ ] insightsRoutes.ts - async conversion complete
- [ ] simulatorRoutes.ts - async conversion complete
- [ ] Other routes - async conversion complete

### Testing Status
- [ ] All endpoints tested with new async DB
- [ ] Data persistence verified
- [ ] Error handling working correctly
- [ ] Performance acceptable
- [ ] No memory leaks

### Deployment Status
- [ ] Local MongoDB working
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Ready for production MongoDB setup

---

## 🚀 After All Routes Are Updated

1. **Remove old temp file** (if created):
   ```bash
   rm src/db/index-mongodb.ts
   rm src/routes/habitsRoutes-new.ts
   ```

2. **Test full application flow:**
   - Register user
   - Log habits
   - Log stress
   - Upload medical file
   - Create experiment
   - View insights
   - Run simulator

3. **Deploy to production:**
   - Set up MongoDB Atlas
   - Update MONGODB_URI in production .env
   - Run migrations if needed
   - Set backups

4. **Monitor in production:**
   - Watch error logs
   - Monitor database performance
   - Track user growth
   - Plan scaling strategy

---

## 💡 Tips for Successful Migration

1. **Work on one route at a time** - Test each thoroughly
2. **Keep the changes simple** - Just add async/await, don't refactor logic
3. **Use curl or Postman to test** - Verify each endpoint works
4. **Check MongoDB** - Use mongosh to verify data is being saved
5. **Document any issues** - Keep notes of what you change and why

---

## 📚 References

- **Mongoose Async**: https://mongoosejs.com/docs/api.html
- **Express Async**: https://expressjs.com/en/guide/error-handling.html
- **MongoDB Transactions**: https://docs.mongodb.com/manual/transactions/
- **Best Practices**: https://mongoosejs.com/docs/best_practices.html

This is a **straightforward migration** - mostly adding `async` keywords and `await` statements. No complex logic changes needed!
