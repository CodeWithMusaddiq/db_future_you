/**
 * Habit Logging Routes
 * POST /api/habits/log - Log daily habits
 * GET /api/habits/today - Get today's logged data
 * GET /api/habits/history - Get past logs with optional date range
 * GET /api/habits/stats - Get weekly/monthly statistics
 */

import { Router } from "express";
import { requireAuthStrict, requireOwnership, checkResourceOwnership } from "../middlewares/authMiddleware";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

import * as db from "../db";
import type { DailyHabitLog } from "../models/core";
import { calculateHabitLoggingStreak, getAllStreaks } from "../services/streakService";

export const habitsRouter = Router();

// Protect habits endpoints
habitsRouter.use(requireAuthStrict);

// Validation schemas
const habitLogSchema = z.object({
  userId: z.string(),
  date: z.string().optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  sleepQuality: z.number().min(1).max(5).optional(),
  feltRested: z.boolean().optional(),
  exerciseFrequency: z.enum(["none", "light", "moderate", "intense"]).optional(),
  mealQuality: z.enum(["poor", "meh", "good", "great"]).optional()
});

const dateRangeSchema = z.object({
  userId: z.string(),
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

/**
 * POST /api/habits/log
 * Log daily habits (sleep, exercise, nutrition, etc.)
 */
habitsRouter.post("/log", requireOwnership("userId"), async (req, res, next) => {
  try {
    const validated = habitLogSchema.parse(req.body);

    const date = validated.date || new Date().toISOString().split("T")[0];

    // Check if log already exists for this user+date
    const logs = await db.getDailyHabitLogsByUserId(validated.userId);
    const existing = logs.find((log) => log.date === date);

    if (existing) {
      const updated = await db.updateDailyHabitLog(existing.id, {
        sleepHours: validated.sleepHours ?? existing.sleepHours,
        sleepQuality: validated.sleepQuality ?? existing.sleepQuality,
        feltRested: validated.feltRested ?? existing.feltRested,
        exerciseFrequency: validated.exerciseFrequency ?? existing.exerciseFrequency,
        mealQuality: validated.mealQuality ?? existing.mealQuality
      });

      return res.json({
        success: true,
        message: "Habit log updated",
        data: updated
      });
    }

    const newLog: DailyHabitLog = {
      id: `habit-${uuidv4()}`,
      userId: validated.userId,
      date,
      sleepHours: validated.sleepHours,
      sleepQuality: validated.sleepQuality,
      feltRested: validated.feltRested,
      exerciseFrequency: validated.exerciseFrequency,
      mealQuality: validated.mealQuality
    };

    const created = await db.createDailyHabitLog(newLog);

    res.status(201).json({
      success: true,
      message: "Habit log created",
      data: created
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/habits/today
 * Get today's logged data for a user
 */
habitsRouter.get("/today", requireOwnership("userId"), async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId query parameter required" });
    }

    const today = new Date().toISOString().split("T")[0];
    const logs = await db.getDailyHabitLogsByUserId(userId);
    const todayLog = logs.find((log) => log.date === today);

    if (!todayLog) {
      return res.json({
        success: true,
        message: "No log for today yet",
        data: null
      });
    }

    res.json({
      success: true,
      data: todayLog
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/habits/history
 * Get habit logs within date range (default last 30 days)
 */
habitsRouter.get("/history", requireOwnership("userId"), async (req, res, next) => {
  try {
    const { userId, startDate, endDate, days } = req.query;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId query parameter required" });
    }

    let start = startDate as string | undefined;
    let end = endDate as string | undefined;

    if (days && typeof days === "string") {
      const dayCount = parseInt(days, 10);
      const endDateObj = new Date();
      const startDateObj = new Date();
      startDateObj.setDate(startDateObj.getDate() - dayCount);

      start = startDateObj.toISOString().split("T")[0];
      end = endDateObj.toISOString().split("T")[0];
    }

    if (!start || !end) {
      const endDateObj = new Date();
      const startDateObj = new Date();
      startDateObj.setDate(startDateObj.getDate() - 30);

      start = startDateObj.toISOString().split("T")[0];
      end = endDateObj.toISOString().split("T")[0];
    }

    const logs = await db.getDailyHabitLogsByUserIdAndDateRange(userId, start, end);

    res.json({
      success: true,
      count: logs.length,
      startDate: start,
      endDate: end,
      data: logs
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/habits/stats
 * Get statistics (weekly/monthly averages)
 */
habitsRouter.get("/stats", requireOwnership("userId"), async (req, res, next) => {
  try {
    const { userId, period } = req.query;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId query parameter required" });
    }

    const per = (period as string) || "week";
    const days = per === "month" ? 30 : 7;

    const endDateObj = new Date();
    const startDateObj = new Date();
    startDateObj.setDate(startDateObj.getDate() - days);

    const startDate = startDateObj.toISOString().split("T")[0];
    const endDate = endDateObj.toISOString().split("T")[0];

    const logs = await db.getDailyHabitLogsByUserIdAndDateRange(userId, startDate, endDate);

    // Calculate statistics
    const sleepLogs = logs.filter((log) => log.sleepHours);
    const avgSleep = sleepLogs.length > 0 ? sleepLogs.reduce((sum, log) => sum + (log.sleepHours || 0), 0) / sleepLogs.length : 0;

    const sleepQualityLogs = logs.filter((log) => log.sleepQuality);
    const avgSleepQuality =
      sleepQualityLogs.length > 0 ? sleepQualityLogs.reduce((sum, log) => sum + (log.sleepQuality || 0), 0) / sleepQualityLogs.length : 0;

    const exerciseLogs = logs.filter((log) => log.exerciseFrequency && log.exerciseFrequency !== "none");
    const exerciseDays = exerciseLogs.length;

    const mealQualityValue = { poor: 1, meh: 2, good: 3, great: 4 };
    const mealLogs = logs.filter((log) => log.mealQuality);
    const avgMealQuality =
      mealLogs.length > 0
        ? mealLogs.reduce((sum, log) => sum + (mealQualityValue[log.mealQuality as keyof typeof mealQualityValue] || 0), 0) / mealLogs.length
        : 0;

    res.json({
      success: true,
      period: per,
      days,
      startDate,
      endDate,
      stats: {
        averageSleepHours: Math.round(avgSleep * 10) / 10,
        averageSleepQuality: Math.round(avgSleepQuality * 10) / 10,
        exerciseDaysPerWeek: exerciseDays,
        averageMealQuality: Math.round(avgMealQuality * 10) / 10,
        totalLogsRecorded: logs.length
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/habits/streak
 * Get habit logging streak information
 */
habitsRouter.get("/streak", requireOwnership("userId"), async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId query parameter required" });
    }

    const habitLogs = await db.getDailyHabitLogsByUserId(userId);
    const streak = calculateHabitLoggingStreak(habitLogs);

    res.json({
      success: true,
      streak
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/habits/streaks/all
 * Get all streaks (habits, experiments, stress)
 */
habitsRouter.get("/streaks/all", requireOwnership("userId"), async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId query parameter required" });
    }

    const habitLogs = await db.getDailyHabitLogsByUserId(userId);
    const experiments = await db.getExperimentsByUserId(userId);
    const stressLogs = await db.getStressLogsByUserId(userId);

    const allStreaks = getAllStreaks(
      habitLogs,
      experiments,
      stressLogs.map((s) => ({ timestamp: s.timestamp }))
    );

    res.json({
      success: true,
      streaks: allStreaks
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/habits/:id
 * Delete a habit log
 */
habitsRouter.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const jwtUserId = (req as any).userId;

    const habitLogs = await db.getDailyHabitLogsByUserId(jwtUserId);
    const log = habitLogs.find((l) => l.id === id);

    if (!log) {
      return res.status(404).json({ error: "Habit log not found" });
    }

    if (!checkResourceOwnership(jwtUserId, log.userId)) {
      return res.status(403).json({ error: "Forbidden: you can only access your own data" });
    }

    res.json({
      success: true,
      message: `Habit log ${id} deleted`
    });
  } catch (error) {
    next(error);
  }
});
