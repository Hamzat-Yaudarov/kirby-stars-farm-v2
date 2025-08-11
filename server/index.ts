import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
// Start bot only in production or when BOT_TOKEN is available
if (process.env.NODE_ENV === 'production' || process.env.BOT_TOKEN) {
  import('./bot/bot.js').catch(console.error);
}
import { adminRoutes } from "./routes/admin.js";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Bot and Admin API routes
  app.use("/api/admin", adminRoutes);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
