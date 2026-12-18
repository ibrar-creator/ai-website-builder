import test from "node:test";
import assert from "node:assert/strict";
import { env } from "../config/env.js";
import { generateWebsite } from "./generate.service.js";

test("retries Gemini 503 responses and returns a prompt-based preview if still unavailable", async () => {
  const originalKey = env.GEMINI_API_KEY;
  const originalFetch = globalThis.fetch;
  let requestCount = 0;
  env.GEMINI_API_KEY = "test-key";
  globalThis.fetch = async () => {
    requestCount += 1;
    return new Response("Temporarily unavailable", { status: 503 });
  };

  try {
    const result = await generateWebsite("A website for a dog walking company");

    assert.equal(requestCount, 3);
    assert.equal(result.generatedBy, "local");
    assert.equal(result.title, "Made for a dog walking company.");
    assert.match(result.generationWarning, /HTTP 503/);
  } finally {
    env.GEMINI_API_KEY = originalKey;
    globalThis.fetch = originalFetch;
  }
});
