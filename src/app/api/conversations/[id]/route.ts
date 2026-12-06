import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(_request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const conversation = await pool.query("SELECT id, title, status FROM conversations WHERE id = $1 AND workspace_id = $2", [id, context.workspace.id]);
  if (!conversation.rows[0]) return Response.json({ error: "Conversation not found." }, { status: 404 });
  const messages = await pool.query("SELECT id, role, content, agent_id, model_provider, model_name, created_at FROM messages WHERE conversation_id = $1 AND workspace_id = $2 ORDER BY created_at ASC LIMIT 100", [id, context.workspace.id]);
  return Response.json({ conversation: conversation.rows[0], messages: messages.rows });
}

export async function DELETE(_request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const result = await pool.query("UPDATE conversations SET status = 'archived', updated_at = now() WHERE id = $1 AND workspace_id = $2 RETURNING id", [id, context.workspace.id]);
  if (!result.rows[0]) return Response.json({ error: "Conversation not found." }, { status: 404 });
  return Response.json({ success: true });
}
