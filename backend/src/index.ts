// import "dotenv/config";
// import express from "express";
// import cors from "cors";
// import helmet from "helmet";

// import { registerRoutes } from "./routes";
// import { errorHandler } from "./middlewares/errorHandler";
// import { notFoundHandler } from "./middlewares/notFoundHandler";
// import { loadConfig } from "./config/env";

// const app = express();

// app.use(helmet());
// app.use(cors());
// app.use(express.json());

// registerRoutes(app);

// app.use(notFoundHandler);
// app.use(errorHandler);

// const config = loadConfig();
// const PORT = config.PORT;

// app.listen(PORT, () => {
//   // eslint-disable-next-line no-console
//   console.log(`FutureYou backend running on port ${PORT}`);
// });

import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { registerRoutes } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import { loadConfig } from "./config/env";
import { connectDatabase } from "./db";

const app = express();

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "FutureYou backend is running 🚀",
    version: "0.1.0",
    database: "MongoDB"
  });
});

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
registerRoutes(app);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Config & Port (SAFE)
const config = loadConfig();
const PORT = Number(config.PORT) || 4000;

// Start server with database connection
async function startServer() {
  try {
    // Connect to MongoDB
    await connectDatabase(config.MONGODB_URI);

    // Start Express server
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 FutureYou backend running on port ${PORT}`);
      // eslint-disable-next-line no-console
      console.log(`📊 Database: MongoDB`);
      // eslint-disable-next-line no-console
      console.log(`🔌 Environment: ${config.NODE_ENV}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
