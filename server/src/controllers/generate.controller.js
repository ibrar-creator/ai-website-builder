import { generateWebsite } from "../services/generate.service.js";
import { generateRequestSchema } from "../schemas/generate.schema.js";
import { AppError } from "../utils/app-error.js";

export const generateWebsiteController = async (req, res) => {
  const validation = generateRequestSchema.safeParse(req.body);
  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Invalid request body", 400);
  }

  const website = await generateWebsite(validation.data.prompt);
  res.status(200).json({
    success: true,
    data: website,
  });
};
