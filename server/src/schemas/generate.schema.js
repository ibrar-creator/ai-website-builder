import { z } from "zod";

export const generateRequestSchema = z.object({
  prompt: z.string().trim().min(3, "Prompt must be at least 3 characters").max(1200, "Prompt must be 1200 characters or fewer"),
});

export const generatedContentSchema = z.object({
  name: z.string().trim().min(1).max(40),
  eyebrow: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(100),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  description: z.string().trim().min(1).max(240),
  ctaLabel: z.string().trim().min(1).max(40),
  navItems: z.array(z.string().trim().min(1).max(20)).length(3),
  benefits: z.array(z.string().trim().min(1).max(40)).length(3),
});

export const normalizeGeneratedContent = (candidate, fallback) => {
  const content = candidate && typeof candidate === "object" && !Array.isArray(candidate)
    ? candidate
    : {};

  const read = (key, schema, defaultValue) => {
    const result = schema.safeParse(content[key]);
    return result.success ? result.data : defaultValue;
  };

  return generatedContentSchema.parse({
    name: read("name", generatedContentSchema.shape.name, fallback.name),
    eyebrow: read("eyebrow", generatedContentSchema.shape.eyebrow, fallback.eyebrow),
    title: read("title", generatedContentSchema.shape.title, fallback.title),
    accent: read("accent", generatedContentSchema.shape.accent, fallback.accent),
    description: read("description", generatedContentSchema.shape.description, fallback.description),
    ctaLabel: read("ctaLabel", generatedContentSchema.shape.ctaLabel, fallback.ctaLabel),
    navItems: read("navItems", generatedContentSchema.shape.navItems, fallback.navItems),
    benefits: read("benefits", generatedContentSchema.shape.benefits, fallback.benefits),
  });
};
