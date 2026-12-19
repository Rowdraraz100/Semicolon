import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { generateBitReply } from "./gemini.js";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("sends Gemini roles and ignores thought-only parts", async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [
              { thought: true, text: "internal reasoning" },
              { text: "A useful " },
              { text: "reply" }
            ]
          }
        }]
      })
    };
  };

  const reply = await generateBitReply({
    apiKey: "test-key",
    system: "Tutor instructions",
    messages: [
      { role: "user", content: "Question" },
      { role: "assistant", content: "Previous reply" }
    ],
    conversational: true
  });

  assert.equal(reply, "A useful reply");
  assert.equal(request.options.headers["x-goog-api-key"], "test-key");
  assert.deepEqual(JSON.parse(request.options.body).contents, [
    { role: "user", parts: [{ text: "Question" }] },
    { role: "model", parts: [{ text: "Previous reply" }] }
  ]);
});

test("reports provider HTTP status without exposing its response body", async () => {
  globalThis.fetch = async () => ({
    ok: false,
    status: 429,
    text: async () => "sensitive provider details"
  });

  await assert.rejects(
    generateBitReply({ apiKey: "test-key", system: "Tutor", messages: [], conversational: false }),
    error => error.status === 429 && !error.message.includes("sensitive provider details")
  );
});

test("rejects a successful response with no usable reply text", async () => {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ candidates: [{ content: { parts: [{ thought: true, text: "hidden" }] } }] })
  });

  await assert.rejects(
    generateBitReply({ apiKey: "test-key", system: "Tutor", messages: [], conversational: false }),
    error => error.status === 502 && error.message === "Gemini returned no reply text"
  );
});

test("classifies request timeouts as gateway timeouts", async () => {
  globalThis.fetch = async () => {
    throw new DOMException("request timed out", "TimeoutError");
  };

  await assert.rejects(
    generateBitReply({ apiKey: "test-key", system: "Tutor", messages: [], conversational: false }),
    error => error.status === 504
  );
});
