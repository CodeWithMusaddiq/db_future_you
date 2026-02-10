import { Router } from "express";
import { isDatabaseConnected, getDatabaseStats } from "../../db";

export const healthRouter = Router();

healthRouter.get("/health", async (_req, res) => {
  try {
    const dbConnected = isDatabaseConnected();
    const stats = dbConnected ? await getDatabaseStats() : null;

    res.json({
      status: "ok",
      service: "future-you-backend",
      timestamp: new Date().toISOString(),
      database: {
        connected: dbConnected,
        stats: stats
      }
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      service: "future-you-backend",
      timestamp: new Date().toISOString(),
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

