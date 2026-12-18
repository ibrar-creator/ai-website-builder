import test from "node:test";
import assert from "node:assert/strict";
import { normalizeGeneratedContent } from "./generate.schema.js";

const fallback = {
  name: "Sage",
  eyebrow: "BOTANICAL FORMULAS",
  title: "Made for a skincare studio.",
  accent: "#98c78a",
  description: "A thoughtful skincare website.",
  ctaLabel: "Explore collection",
  navItems: ["Shop", "About", "Journal"],
  benefits: ["Thoughtfully made", "Consciously sourced", "Designed to last"],
};

test("normalizes omitted or invalid AI fields to validated template content", () => {
  const result = normalizeGeneratedContent(
    { name: "Fern", title: "Care for every day.", accent: "green" },
    fallback,
  );

  assert.equal(result.name, "Fern");
  assert.equal(result.title, "Care for every day.");
  assert.equal(result.accent, fallback.accent);
  assert.deepEqual(result.navItems, fallback.navItems);
  assert.deepEqual(result.benefits, fallback.benefits);
});

test("preserves complete valid AI content", () => {
  const result = normalizeGeneratedContent(fallback, fallback);

  assert.deepEqual(result, fallback);
});
