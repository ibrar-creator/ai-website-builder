import { env } from "../config/env.js";
import { normalizeGeneratedContent } from "../schemas/generate.schema.js";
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

const getSubject = (prompt) => {
  const cleaned = prompt.trim().replace(/[.!?]+$/, "");
  const match = cleaned.match(
    /(?:website|web\s?page|landing\s?page|site|homepage)\s+(?:for|about)\s+(.+)$/i,
  );
  const subject = (match?.[1] || cleaned)
    .replace(/^(?:please\s+)?(?:create|build|design|make|generate)\s+/i, "")
    .replace(/^(?:a|an|the)\s+(?:website|web\s?page|landing\s?page|site|homepage)\s+/i, "")
    .replace(/^(?:my|our)\s+/i, "")
    .trim();

  return subject || "your next big idea";
};

const createLocalContent = (prompt, template) => ({
  ...template.fallback,
  title: `Made for ${getSubject(prompt)}.`,
  description: `A polished, modern website designed for ${getSubject(prompt)}.`,
  prompt,
  generatedBy: "local",
});

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const generateWithGemini = async (prompt, fallback) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
  const requestBody = JSON.stringify({
    contents: [{
      role: "user",
      parts: [{
        text: [
          "Create concise content for a polished website preview from this request.",
          "Return only JSON with these fields: name, eyebrow, title, accent, description, ctaLabel, navItems, benefits.",
          "name is a short brand name; eyebrow is an uppercase tagline; title is a strong hero headline.",
          "accent must be a six-digit hex color. navItems and benefits must each contain exactly three short strings.",
          "Include every field. Do not leave any field blank.",
          "Do not include HTML, markdown, or extra fields.",
          `Website request: ${prompt}`,
        ].join("\n"),
      }],
    }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
      responseSchema: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          eyebrow: { type: "STRING" },
          title: { type: "STRING" },
          accent: { type: "STRING" },
          description: { type: "STRING" },
          ctaLabel: { type: "STRING" },
          navItems: { type: "ARRAY", items: { type: "STRING" } },
          benefits: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: [
          "name",
          "eyebrow",
          "title",
          "accent",
          "description",
          "ctaLabel",
          "navItems",
          "benefits",
        ],
      },
    },
  });

  let response;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        signal: AbortSignal.timeout(30000),
        body: requestBody,
      });
    } catch (error) {
      if (error.name === "TimeoutError" || error.name === "AbortError") {
        throw new AppError("Website generation timed out. Please try again.", 504);
      }
      if (attempt === 2) {
        throw new AppError("Unable to reach the AI provider. Please try again.", 503);
      }
      await wait(500 * (attempt + 1));
      continue;
    }

    if (response.ok || response.status < 500 || attempt === 2) break;
    await wait(500 * (attempt + 1));
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AppError("Gemini rejected the API key. Check GEMINI_API_KEY in your server .env file.", 502);
    }
    if (response.status === 404) {
      throw new AppError(`Gemini model "${env.GEMINI_MODEL}" was not found. Check GEMINI_MODEL in your server .env file.`, 502);
    }
    if (response.status === 429) {
      throw new AppError("Gemini quota or rate limit reached. Check your Google AI Studio quota and billing.", 503);
    }
    if (response.status >= 500) {
      throw new AppError(`Gemini is temporarily unavailable (HTTP ${response.status}).`, 503);
    }
    throw new AppError(`Gemini returned HTTP ${response.status}. Check the server logs and provider configuration.`, 502);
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

  return normalizeGeneratedContent(parsed, fallback);
};

export const generateWebsite = async (prompt) => {
  const template = getTemplate(prompt);
  const fallback = createLocalContent(prompt, template);
  let content = fallback;
  let generationWarning;

  if (env.GEMINI_API_KEY) {
    try {
      content = await generateWithGemini(prompt, fallback);
    } catch (error) {
      if (!(error instanceof AppError) || ![503, 504].includes(error.statusCode)) {
        throw error;
      }

      generationWarning = `${error.message} Showing a prompt-based preview instead.`;
      console.error(generationWarning);
    }
  }

  return {
    ...content,
    id: template.id,
    prompt,
    generatedBy: content.generatedBy || (env.GEMINI_API_KEY ? "gemini" : "local"),
    ...(generationWarning ? { generationWarning } : {}),
  };
};
