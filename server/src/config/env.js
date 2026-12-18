
import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const configDirectory = dirname(fileURLToPath(import.meta.url));

loadEnv({ path: resolve(configDirectory, "../../.env") });
loadEnv({ path: resolve(configDirectory, "../.env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().default(5000),

  CLIENT_URL: z.string().url()
    .default("http://localhost:3000"),

  MONGODB_URI: z.string().optional(),

  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-3.5-flash-lite"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Environment validation failed:");
  console.error(result.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = result.data;
