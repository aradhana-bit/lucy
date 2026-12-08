type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function generateLucyResponse(messages: ChatMessage[]) {
  if (process.env.LUCY_AI_ENABLED !== "true") {
    throw new Error("Lucy AI is currently paused. Enable an AI model in the project environment to start conversations.");
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const gatewayToken = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  const provider = openAiKey ? "openai" : geminiKey ? "gemini" : gatewayToken ? "vercel-ai-gateway" : null;
  const model = openAiKey
    ? process.env.OPENAI_MODEL || "gpt-4.1-mini"
    : geminiKey
      ? process.env.GEMINI_MODEL || "gemini-3.1-flash-lite"
      : process.env.AI_GATEWAY_MODEL;

  if (!provider || !model) {
    throw new Error("No AI provider is configured. Add a Gemini API key for the free tier, or configure another provider.");
  }

  const endpoint = provider === "openai"
    ? "https://api.openai.com/v1/chat/completions"
    : provider === "gemini"
      ? "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
      : "https://ai-gateway.vercel.sh/v1/chat/completions";
  const apiKey = openAiKey || geminiKey || gatewayToken;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + apiKey,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1400,
    }),
    signal: AbortSignal.timeout(60000),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.error?.message === "string" ? payload.error.message : "The AI provider could not complete this request.";
    throw new Error(message);
  }

  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("The AI provider returned an empty response.");
  }

  return {
    content: content.trim(),
    model,
    provider,
  };
}
