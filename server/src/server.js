import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";

const startServer = async () => {
  if (env.MONGODB_URI) {
    try {
      await connectDB();
    } catch (error) {
      console.error(
        "Starting without MongoDB; database-dependent features are unavailable:",
        error.message,
      );
    }
  } else {
    console.log("MongoDB URI not configured; starting in local mode.");
  }

  app.listen(env.PORT, () => {
    console.log(`AI Website Builder API listening on port ${env.PORT}`);
    console.log(
      env.GEMINI_API_KEY
        ? `Gemini generation enabled with ${env.GEMINI_MODEL}.`
        : "Gemini API key not found; using local generation.",
    );
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});