/**
 * MongoDB-backed database layer
 * Uses Mongoose for schema validation and connection management
 */

import mongoose from "mongoose";
import type {
  User,
  DailyHabitLog,
  StressLog,
  MedicalRecord,
  Experiment,
  FutureScoreSnapshot
} from "../models/core";
import {
  UserModel,
  DailyHabitLogModel,
  StressLogModel,
  MedicalRecordModel,
  ExperimentModel,
  FutureScoreSnapshotModel
} from "./schemas";

let isConnected = false;

/**
 * Connect to MongoDB
 */
export async function connectDatabase(mongoUri: string): Promise<void> {
  if (isConnected) {
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      minPoolSize: 2
    });
    isConnected = true;
    // eslint-disable-next-line no-console
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }
}

/**
 * Disconnect from MongoDB
 */
export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    // eslint-disable-next-line no-console
    console.log("✅ MongoDB disconnected");
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("❌ MongoDB disconnection failed:", error);
    throw error;
  }
}

/**
 * Check if database is connected
 */
export function isDatabaseConnected(): boolean {
  return isConnected;
}

// ===== USER OPERATIONS =====

export async function createUser(user: User): Promise<User> {
  const newUser = new UserModel(user);
  const saved = await newUser.save();
  return saved.toObject() as User;
}

export async function getUserById(id: string): Promise<User | null> {
  const user = await UserModel.findOne({ id }).lean();
  return user as User | null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const user = await UserModel.findOne({ email }).lean();
  return user as User | null;
}

export async function getAllUsers(): Promise<User[]> {
  const users = await UserModel.find().lean();
  return users as User[];
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User | null> {
  const user = await UserModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
  return user as User | null;
}

// ===== DAILY HABIT LOG OPERATIONS =====

export async function createDailyHabitLog(log: DailyHabitLog): Promise<DailyHabitLog> {
  const newLog = new DailyHabitLogModel(log);
  const saved = await newLog.save();
  return saved.toObject() as DailyHabitLog;
}

export async function getDailyHabitLogsByUserId(userId: string): Promise<DailyHabitLog[]> {
  const logs = await DailyHabitLogModel.find({ userId }).sort({ date: -1 }).lean();
  return logs as DailyHabitLog[];
}

export async function getDailyHabitLogsByUserIdAndDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<DailyHabitLog[]> {
  const logs = await DailyHabitLogModel.find({
    userId,
    date: { $gte: startDate, $lte: endDate }
  })
    .sort({ date: -1 })
    .lean();
  return logs as DailyHabitLog[];
}

export async function getDailyHabitLogByUserIdAndDate(userId: string, date: string): Promise<DailyHabitLog | null> {
  const log = await DailyHabitLogModel.findOne({ userId, date }).lean();
  return log as DailyHabitLog | null;
}

export async function updateDailyHabitLog(id: string, updates: Partial<DailyHabitLog>): Promise<DailyHabitLog | null> {
  const log = await DailyHabitLogModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
  return log as DailyHabitLog | null;
}

// ===== STRESS LOG OPERATIONS =====

export async function createStressLog(log: StressLog): Promise<StressLog> {
  const newLog = new StressLogModel(log);
  const saved = await newLog.save();
  return saved.toObject() as StressLog;
}

export async function getStressLogsByUserId(userId: string): Promise<StressLog[]> {
  const logs = await StressLogModel.find({ userId }).sort({ timestamp: -1 }).lean();
  return logs as StressLog[];
}

export async function getStressLogsByUserIdAndDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<StressLog[]> {
  const logs = await StressLogModel.find({
    userId,
    timestamp: { $gte: `${startDate}T00:00:00Z`, $lt: `${endDate}T23:59:59Z` }
  })
    .sort({ timestamp: -1 })
    .lean();
  return logs as StressLog[];
}

// ===== MEDICAL RECORD OPERATIONS =====

export async function createMedicalRecord(record: MedicalRecord): Promise<MedicalRecord> {
  const newRecord = new MedicalRecordModel(record);
  const saved = await newRecord.save();
  return saved.toObject() as MedicalRecord;
}

export async function getMedicalRecordsByUserId(userId: string): Promise<MedicalRecord[]> {
  const records = await MedicalRecordModel.find({ userId }).sort({ eventDate: -1 }).lean();
  return records as MedicalRecord[];
}

export async function getMedicalRecordById(id: string): Promise<MedicalRecord | null> {
  const record = await MedicalRecordModel.findOne({ id }).lean();
  return record as MedicalRecord | null;
}

export async function updateMedicalRecord(id: string, updates: Partial<MedicalRecord>): Promise<MedicalRecord | null> {
  const record = await MedicalRecordModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
  return record as MedicalRecord | null;
}

// ===== EXPERIMENT OPERATIONS =====

export async function createExperiment(experiment: Experiment): Promise<Experiment> {
  const newExperiment = new ExperimentModel(experiment);
  const saved = await newExperiment.save();
  return saved.toObject() as Experiment;
}

export async function getExperimentsByUserId(userId: string): Promise<Experiment[]> {
  const experiments = await ExperimentModel.find({ userId }).sort({ startDate: -1 }).lean();
  return experiments as Experiment[];
}

export async function getExperimentById(id: string): Promise<Experiment | null> {
  const experiment = await ExperimentModel.findOne({ id }).lean();
  return experiment as Experiment | null;
}

export async function updateExperiment(id: string, updates: Partial<Experiment>): Promise<Experiment | null> {
  const experiment = await ExperimentModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
  return experiment as Experiment | null;
}

export async function getExperimentsByUserIdAndStatus(userId: string, status: string): Promise<Experiment[]> {
  const experiments = await ExperimentModel.find({ userId, status }).sort({ startDate: -1 }).lean();
  return experiments as Experiment[];
}

// ===== FUTURE SCORE SNAPSHOT OPERATIONS =====

export async function createFutureScoreSnapshot(snapshot: FutureScoreSnapshot): Promise<FutureScoreSnapshot> {
  const newSnapshot = new FutureScoreSnapshotModel(snapshot);
  const saved = await newSnapshot.save();
  return saved.toObject() as FutureScoreSnapshot;
}

export async function getFutureScoreSnapshotsByUserId(userId: string): Promise<FutureScoreSnapshot[]> {
  const snapshots = await FutureScoreSnapshotModel.find({ userId }).sort({ createdAt: -1 }).lean();
  return snapshots as FutureScoreSnapshot[];
}

export async function getLatestFutureScoreSnapshot(userId: string, horizonYears: number): Promise<FutureScoreSnapshot | null> {
  const snapshot = await FutureScoreSnapshotModel.findOne({ userId, horizonYears }).sort({ createdAt: -1 }).lean();
  return snapshot as FutureScoreSnapshot | null;
}

// ===== UTILITY FUNCTIONS =====

/**
 * Clear all collections (use only in testing/development)
 */
export async function clearDatabase(): Promise<void> {
  await Promise.all([
    UserModel.deleteMany({}),
    DailyHabitLogModel.deleteMany({}),
    StressLogModel.deleteMany({}),
    MedicalRecordModel.deleteMany({}),
    ExperimentModel.deleteMany({}),
    FutureScoreSnapshotModel.deleteMany({})
  ]);
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<Record<string, number>> {
  const [userCount, habitCount, stressCount, medicalCount, experimentCount, snapshotCount] = await Promise.all([
    UserModel.countDocuments(),
    DailyHabitLogModel.countDocuments(),
    StressLogModel.countDocuments(),
    MedicalRecordModel.countDocuments(),
    ExperimentModel.countDocuments(),
    FutureScoreSnapshotModel.countDocuments()
  ]);

  return {
    users: userCount,
    habitLogs: habitCount,
    stressLogs: stressCount,
    medicalRecords: medicalCount,
    experiments: experimentCount,
    scoreSnapshots: snapshotCount
  };
}
