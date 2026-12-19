// Server-side Gemini request for Bit. The API key never leaves Cloud Functions.
const MODEL = "gemini-4-hydrogen";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

function geminiError(message, status) {
  return Object.assign(new Error(message), { status });
}

export async function generateBitReply({ apiKey, system, messages, conversational }) {
  if (!apiKey) throw geminiError("Gemini API key is missing", 401);

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map(({ role, content }) => ({
          role: role === "assistant" ? "model" : "user",
          parts: [{ text: content }]
        })),
        generationConfig: {
          maxOutputTokens: conversational ? 4096 : 1024,
          thinkingConfig: { thinkingLevel: "LOW" }
        }
      }),
      signal: AbortSignal.timeout(35000)
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw geminiError(timedOut ? "Gemini request timed out" : "Gemini request could not reach the service", timedOut ? 504 : 503);
  }

  if (!response.ok) {
    // Never log the provider response or credentials; a status code is enough
    // to distinguish quota, authentication and service failures.
    throw geminiError(`Gemini request failed (HTTP ${response.status})`, response.status);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw geminiError("Gemini returned an invalid response", 502);
  }
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) throw geminiError("Gemini returned no reply text", 502);
  const reply = parts
    .filter(part => !part.thought && typeof part.text === "string")
    .map(part => part.text)
    .join("")
    .trim();
  if (!reply) throw geminiError("Gemini returned no reply text", 502);
  return reply;
}
