
import { Router } from "express";
import mongoose from "mongoose";
import { env } from "../config/env.js";

const router = Router();

router.get("/", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: "AI Website Builder API is healthy",

    services: {
      api: "running",
      database: databaseConnected ? "connected" : "disconnected",
      ai: env.GEMINI_API_KEY
        ? { configured: true, model: env.GEMINI_MODEL }
        : { configured: false, mode: "local" },
    },

    timestamp: new Date().toISOString(),
  });
});

export default router;
