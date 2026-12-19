// Server-side Gemini request for Bit. The API key never leaves Cloud Functions.
const MODEL = "gemini-4-hydrogen";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export async function generateBitReply({ apiKey, system, messages, conversational }) {
  if (!apiKey) throw Object.assign(new Error("Gemini API key is missing"), { status: 401 });

  const response = await fetch(ENDPOINT, {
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

  if (!response.ok) {
    // Never log the provider response or credentials; a status code is enough
    // to distinguish quota, authentication and service failures.
    throw Object.assign(new Error(`Gemini request failed (HTTP ${response.status})`), { status: response.status });
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  return (candidate?.content?.parts || [])
    .filter(part => !part.thought && typeof part.text === "string")
    .map(part => part.text)
    .join("")
    .trim();
}
