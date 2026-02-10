import mongoose, { Schema, Document } from "mongoose";
import type {
  User,
  DailyHabitLog,
  StressLog,
  MedicalRecord,
  Experiment,
  FutureScoreSnapshot
} from "../models/core";

// User Schema
const UserSchema = new Schema<User & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, sparse: true, index: true },
    passwordHash: { type: String },
    age: { type: Number, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    baselineHealthNotes: { type: String }
  },
  { timestamps: true }
);

// Daily Habit Log Schema
const DailyHabitLogSchema = new Schema<DailyHabitLog & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    date: { type: String, required: true, index: true },
    sleepHours: { type: Number },
    sleepQuality: { type: Number, min: 1, max: 5 },
    feltRested: { type: Boolean },
    exerciseFrequency: { type: String, enum: ["none", "light", "moderate", "intense"] },
    mealQuality: { type: String, enum: ["poor", "meh", "good", "great"] }
  },
  { timestamps: true }
);

DailyHabitLogSchema.index({ userId: 1, date: 1 });

// Stress Log Schema
const StressLogSchema = new Schema<StressLog & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    timestamp: { type: String, required: true, index: true },
    level: { type: Number, required: true, min: 1, max: 5 },
    trigger: { type: String, enum: ["work", "relationships", "health", "money", "other"] }
  },
  { timestamps: true }
);

StressLogSchema.index({ userId: 1, timestamp: 1 });

// Medical Record Schema
const MedicalRecordSchema = new Schema<MedicalRecord & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    uploadedAt: { type: String, required: true },
    sourceFileName: { type: String, required: true },
    sourceFilePath: { type: String, required: true },
    summary: { type: String, required: true },
    plainLanguageSummary: { type: String },
    structuredFindings: { type: Schema.Types.Mixed, default: {} },
    citedSources: [
      {
        page: { type: Number },
        snippet: { type: String }
      }
    ],
    eventDate: { type: String, index: true }
  },
  { timestamps: true }
);

MedicalRecordSchema.index({ userId: 1, eventDate: 1 });

// Experiment Schema
const ExperimentSchema = new Schema<Experiment & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    focusHabit: { type: String, enum: ["sleep", "stress", "exercise", "nutrition", "other"], required: true },
    targetChange: { type: String, required: true },
    hypothesis: { type: String, required: true },
    startDate: { type: String, required: true, index: true },
    endDate: { type: String },
    status: { type: String, enum: ["planned", "running", "completed", "cancelled"], required: true },
    predictedImpact: {
      futureScoreDelta: { type: Number },
      stressDropPercent: { type: Number }
    },
    actualImpact: {
      futureScoreDelta: { type: Number },
      stressDropPercent: { type: Number }
    }
  },
  { timestamps: true }
);

ExperimentSchema.index({ userId: 1, status: 1 });

// Future Score Snapshot Schema
const FutureScoreSnapshotSchema = new Schema<FutureScoreSnapshot & Document>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    createdAt: { type: String, required: true },
    horizonYears: { type: Number, required: true, enum: [1, 5, 10, 20] },
    physicalHealth: { type: Number, min: 0, max: 100, required: true },
    mentalResilience: { type: Number, min: 0, max: 100, required: true },
    energyLevels: { type: Number, min: 0, max: 100, required: true },
    riskLevel: { type: String, enum: ["low", "moderate", "high"], required: true }
  },
  { timestamps: true }
);

FutureScoreSnapshotSchema.index({ userId: 1, horizonYears: 1, createdAt: -1 });

// Export Models
export const UserModel = mongoose.model<User & Document>("User", UserSchema);
export const DailyHabitLogModel = mongoose.model<DailyHabitLog & Document>("DailyHabitLog", DailyHabitLogSchema);
export const StressLogModel = mongoose.model<StressLog & Document>("StressLog", StressLogSchema);
export const MedicalRecordModel = mongoose.model<MedicalRecord & Document>("MedicalRecord", MedicalRecordSchema);
export const ExperimentModel = mongoose.model<Experiment & Document>("Experiment", ExperimentSchema);
export const FutureScoreSnapshotModel = mongoose.model<FutureScoreSnapshot & Document>(
  "FutureScoreSnapshot",
  FutureScoreSnapshotSchema
);
