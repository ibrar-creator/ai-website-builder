
import { Router } from "express";
import mongoose from "mongoose";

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
    },

    timestamp: new Date().toISOString(),
  });
});

export default router;
