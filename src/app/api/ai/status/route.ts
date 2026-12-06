import { getAppContext } from "@/lib/workspace";

export const runtime = "nodejs";

export async function GET() {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const openAiConfigured = Boolean(process.env.OPENAI_API_KEY);
  const gatewayConfigured = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
  const model = openAiConfigured
    ? process.env.OPENAI_MODEL || "gpt-4.1-mini"
    : process.env.AI_GATEWAY_MODEL || null;
  const enabled = process.env.LUCY_AI_ENABLED === "true";
  const configured = enabled && Boolean(model) && (openAiConfigured || gatewayConfigured);

  return Response.json({
    enabled,
    configured,
    provider: openAiConfigured ? "OpenAI" : gatewayConfigured ? "Vercel AI Gateway" : null,
    model,
  });
}
