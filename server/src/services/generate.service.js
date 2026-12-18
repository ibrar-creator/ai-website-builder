import { env } from "../config/env.js";
import { generatedContentSchema } from "../schemas/generate.schema.js";
import { AppError } from "../utils/app-error.js";

const templates = [
  {
    id: "sage",
    category: /wellness|skin|beauty|organic|natural|sustainable|food|health/i,
    fallback: {
      name: "Sage",
      eyebrow: "BOTANICAL FORMULAS",
      title: "Care for skin, naturally.",
      accent: "#98c78a",
      ctaLabel: "Explore collection",
      navItems: ["Shop", "About", "Journal"],
      benefits: ["Thoughtfully made", "Consciously sourced", "Designed to last"],
    },
  },
  {
    id: "studio",
    category: /agency|portfolio|creative|design|studio|photography|artist/i,
    fallback: {
      name: "Studio",
      eyebrow: "INDEPENDENT CREATIVE STUDIO",
      title: "Ideas made visible.",
      accent: "#ec9bdb",
      ctaLabel: "Discover our work",
      navItems: ["Work", "About", "Contact"],
      benefits: ["Made with intention", "Built around people", "Always evolving"],
    },
  },
  {
    id: "launch",
    category: /startup|saas|app|tech|launch|software|platform|digital/i,
    fallback: {
      name: "Launch",
      eyebrow: "FUTURE-READY SOFTWARE",
      title: "Build what comes next.",
      accent: "#62b7dd",
      ctaLabel: "Explore the platform",
      navItems: ["Product", "Solutions", "Company"],
      benefits: ["Simple by design", "Ready to scale", "Made for teams"],
    },
  },
];

const getTemplate = (prompt) =>
  templates.find((template) => template.category.test(prompt)) || templates[0];

const createLocalContent = (prompt, template) => ({
  ...template.fallback,
  description: `A polished, modern website designed for ${prompt.replace(/[.!?]+$/, "")}.`,
  prompt,
  generatedBy: "local",
});

const generateWithGemini = async (prompt) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY,
      },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        contents: [{
          role: "user",
          parts: [{
            text: [
              "Create concise content for a polished website preview from this request.",
              "Return only JSON with these fields: name, eyebrow, title, accent, description, ctaLabel, navItems, benefits.",
              "name is a short brand name; eyebrow is an uppercase tagline; title is a strong hero headline.",
              "accent must be a six-digit hex color. navItems and benefits must each contain exactly three short strings.",
              "Do not include HTML, markdown, or extra fields.",
              `Website request: ${prompt}`,
            ].join("\n"),
          }],
        }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      }),
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new AppError("Website generation timed out. Please try again.", 504);
    }
    throw new AppError("Unable to reach the AI provider. Please try again.", 503);
  }

  if (!response.ok) {
    const statusCode = response.status === 429 ? 503 : 502;
    throw new AppError("The AI provider could not generate a website right now. Please try again.", statusCode);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new AppError("The AI provider returned an invalid response. Please try again.", 502);
  }
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new AppError("The AI provider returned an empty response. Please try again.", 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AppError("The AI provider returned invalid website content. Please try again.", 502);
  }

  const validated = generatedContentSchema.safeParse(parsed);
  if (!validated.success) {
    throw new AppError("The AI provider returned incomplete website content. Please try again.", 502);
  }
  return validated.data;
};

export const generateWebsite = async (prompt) => {
  const template = getTemplate(prompt);
  const content = env.GEMINI_API_KEY
    ? await generateWithGemini(prompt)
    : createLocalContent(prompt, template);

  return {
    ...content,
    id: template.id,
    prompt,
    generatedBy: env.GEMINI_API_KEY ? "gemini" : "local",
  };
};
