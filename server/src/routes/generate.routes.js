import { Router } from "express";

const router = Router();

const templates = [
  {
    id: "sage",
    name: "Sage",
    eyebrow: "A new perspective",
    title: "Build a better digital future.",
    accent: "#9ccf8b",
  },
  {
    id: "studio",
    name: "Studio",
    eyebrow: "Creative direction",
    title: "Ideas made visible.",
    accent: "#f1a9ff",
  },
  {
    id: "launch",
    name: "Launch",
    eyebrow: "Move with purpose",
    title: "Turn ambitious plans into momentum.",
    accent: "#67c6f2",
  },
];

router.post("/", (req, res) => {
  const prompt = String(req.body.prompt || "").trim();
  if (!prompt) {
    return res.status(400).json({
      success: false,
      message: "Prompt is required",
    });
  }

  const lowered = prompt.toLowerCase();
  let template = templates[0];
  if (/(agency|portfolio|creative|design|studio)/.test(lowered)) template = templates[1];
  if (/(startup|saas|app|tech|launch|software)/.test(lowered)) template = templates[2];

  res.json({
    success: true,
    data: {
      ...template,
      prompt,
      description: `A polished, modern website for ${prompt.replace(/[.!?]+$/, "")}.`,
    },
  });
});

export default router;
