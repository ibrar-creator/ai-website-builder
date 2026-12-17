import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";

const startServer = async () => {
  if (env.MONGODB_URI) {
    await connectDB();
  } else {
    console.log("MongoDB URI not configured; starting in local mode.");
  }

  app.listen(env.PORT, () => {
    console.log(`AI Website Builder API listening on port ${env.PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});