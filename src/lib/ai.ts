type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function generateLucyResponse(messages: ChatMessage[]) {
  if (process.env.LUCY_AI_ENABLED !== "true") {
    throw new Error("Lucy AI is currently paused. Enable an AI model in the project environment to start conversations.");
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  const gatewayToken = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  const model = openAiKey
    ? process.env.OPENAI_MODEL || "gpt-4.1-mini"
    : process.env.AI_GATEWAY_MODEL;

  if (!model || (!openAiKey && !gatewayToken)) {
    throw new Error("No AI provider is configured. Add an OpenAI key or configure Vercel AI Gateway before enabling Lucy AI.");
  }

  const endpoint = openAiKey
    ? "https://api.openai.com/v1/chat/completions"
    : "https://ai-gateway.vercel.sh/v1/chat/completions";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + (openAiKey || gatewayToken),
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
    provider: openAiKey ? "openai" : "vercel-ai-gateway",
  };
}
