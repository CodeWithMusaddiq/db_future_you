/**
 * Auth routes for user registration and login
 * Uses MongoDB for persistence via async/await
 */

import { Router } from "express";
import { z } from "zod";

import { createUser, getUserById, getUserByEmail } from "../db";
import type { User, Gender } from "../models/core";
import { hashPassword, comparePassword, generateToken } from "../services/authService";

const registerSchema = z.object({
  id: z.string(),
  email: z.string().email().optional(),
  password: z.string().min(6),
  age: z.number().min(13).max(120),
  gender: z.enum(["male", "female", "other"]),
  baselineHealthNotes: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export const authRouter = Router();

/**
 * POST /auth/register
 * Register a new user
 */
authRouter.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);

    // Check if user already exists
    const existing = await getUserById(parsed.id);
    if (existing) return res.status(409).json({ error: "User already exists" });

    const passwordHash = await hashPassword(parsed.password);

    const user: User = {
      id: parsed.id,
      email: parsed.email,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
      age: parsed.age,
      gender: parsed.gender as Gender,
      baselineHealthNotes: parsed.baselineHealthNotes
    };

    const savedUser = await createUser(user);

    const token = generateToken({ userId: savedUser.id });

    res.status(201).json({ success: true, user: savedUser, token, message: `Welcome, ${parsed.id}!` });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /auth/login
 * Login user with email and password
 */
authRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);

    // Find user by email
    const found = await getUserByEmail(parsed.email);

    if (!found || !found.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const ok = await comparePassword(parsed.password, found.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken({ userId: found.id });

    res.json({ success: true, user: found, token, message: `Welcome back, ${found.email}!` });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /auth/me
 * Get current authenticated user info
 * Query: userId
 */
authRouter.get("/me", async (req, res, next) => {
  try {
    const userId = req.query.userId as string;

    if (!userId) {
      return res.status(400).json({ error: "userId query parameter is required" });
    }

    const user = await getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user,
      authenticated: true
    });
  } catch (err) {
    next(err);
  }
});
