import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";
import { generateLucyResponse } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const conversationId = typeof body?.conversationId === "string" ? body.conversationId : "";
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!conversationId || content.length < 1 || content.length > 8000) return Response.json({ error: "A conversation and a message of up to 8000 characters are required." }, { status: 400 });

  const conversation = await pool.query("SELECT id FROM conversations WHERE id = $1 AND workspace_id = $2 AND status = 'active'", [conversationId, context.workspace.id]);
  if (!conversation.rows[0]) return Response.json({ error: "Conversation not found." }, { status: 404 });

  const history = await pool.query("SELECT role, content FROM messages WHERE conversation_id = $1 AND workspace_id = $2 ORDER BY created_at DESC LIMIT 18", [conversationId, context.workspace.id]);
  const messages = [
    { role: "system" as const, content: "You are Lucy, a thoughtful AI assistant inside a project workspace. Be clear, useful, and honest. Do not claim to have performed actions, accessed external systems, or executed code unless a connected tool actually did so. Help the user plan projects, tasks, research, and software work. Keep answers structured and practical." },
    ...history.rows.reverse().filter(row => row.role === "user" || row.role === "assistant").map(row => ({ role: row.role as "user" | "assistant", content: row.content })),
    { role: "user" as const, content },
  ];

  try {
    const generated = await generateLucyResponse(messages);
    await pool.query("INSERT INTO messages (workspace_id, conversation_id, role, content, model_provider, model_name) VALUES ($1, $2, 'user', $3, $4, $5)", [context.workspace.id, conversationId, content, generated.provider, generated.model]);
    const assistant = await pool.query("INSERT INTO messages (workspace_id, conversation_id, role, content, model_provider, model_name) VALUES ($1, $2, 'assistant', $3, $4, $5) RETURNING id, role, content, created_at, model_provider, model_name", [context.workspace.id, conversationId, generated.content, generated.provider, generated.model]);
    await pool.query("UPDATE conversations SET updated_at = now(), title = COALESCE(NULLIF(title, 'New conversation'), left($3, 80)) WHERE id = $1 AND workspace_id = $2", [conversationId, context.workspace.id, content]);
    return Response.json({ message: assistant.rows[0] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lucy could not complete this request.";
    return Response.json({ error: message }, { status: 503 });
  }
}
