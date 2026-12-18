import test from "node:test";
import assert from "node:assert/strict";
import { generateRequestSchema, generatedContentSchema } from "./generate.schema.js";

test("generation requests require a trimmed prompt within the supported length", () => {
  assert.equal(generateRequestSchema.parse({ prompt: "  Build a site  " }).prompt, "Build a site");
  assert.equal(generateRequestSchema.safeParse({ prompt: "  " }).success, false);
  assert.equal(generateRequestSchema.safeParse({ prompt: "x".repeat(1201) }).success, false);
});

test("generated website content rejects invalid colors and incomplete navigation", () => {
  const content = {
    name: "Sage",
    eyebrow: "BOTANICAL FORMULAS",
    title: "Care for skin, naturally.",
    accent: "#98c78a",
    description: "A skincare website",
    ctaLabel: "Explore",
    navItems: ["Shop", "About", "Journal"],
    benefits: ["Thoughtfully made", "Consciously sourced", "Designed to last"],
  };

  assert.equal(generatedContentSchema.safeParse(content).success, true);
  assert.equal(generatedContentSchema.safeParse({ ...content, accent: "green" }).success, false);
  assert.equal(generatedContentSchema.safeParse({ ...content, navItems: ["Shop"] }).success, false);
});
