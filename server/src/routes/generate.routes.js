import { Router } from "express";
import { generateWebsiteController } from "../controllers/generate.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.post("/", asyncHandler(generateWebsiteController));

export default router;
