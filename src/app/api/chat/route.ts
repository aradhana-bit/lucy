import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";

export const runtime = "nodejs";
export const maxDuration = 30;

const systemPrompt = `You are Lucy, the central AI companion and workforce coordinator.
Be clear, warm, practical, and honest. Help the user turn ideas into actionable work.
Do not claim to have executed actions, accessed accounts, changed files, or contacted services unless a connected tool actually completed that action.
When a task benefits from specialist input, explain which Lucy specialist could help: Product, Research, Developer, Designer, Marketing, Finance, Legal, or QA.
Do not present legal, financial, or medical information as professional advice.`;

export async function POST(request: Request) {
  if (process.env.LUCY_AI_ENABLED !== "true" || !process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: "Lucy AI chat is not enabled yet. Complete authentication and configure the AI environment first." },
      { status: 503 },
    );
  }

  let body: { messages?: UIMessage[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 40) {
    return Response.json({ error: "Send between 1 and 40 conversation messages." }, { status: 400 });
  }

  const latestMessage = body.messages[body.messages.length - 1];
  const latestText = latestMessage?.parts
    ?.filter((part) => part.type === "text")
    .map((part) => part.text)
    .join(" ") ?? "";

  if (latestText.length > 12000) {
    return Response.json({ error: "Message is too long. Keep it under 12,000 characters." }, { status: 413 });
  }

  try {
    const result = streamText({
      model: openai.responses(process.env.OPENAI_MODEL || "gpt-6-luna"),
      system: systemPrompt,
      messages: await convertToModelMessages(body.messages),
      maxOutputTokens: 2000,
    });

    return result.toUIMessageStreamResponse({
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Lucy could not start this response. Please try again." }, { status: 500 });
  }
}
