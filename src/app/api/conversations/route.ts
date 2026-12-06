import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await pool.query(
    "SELECT c.id, c.title, c.status, c.created_at, c.updated_at, (SELECT m.content FROM messages m WHERE m.conversation_id = c.id AND m.workspace_id = c.workspace_id ORDER BY m.created_at DESC LIMIT 1) AS last_message FROM conversations c WHERE c.workspace_id = $1 AND c.status = 'active' ORDER BY c.updated_at DESC LIMIT 50",
    [context.workspace.id],
  );
  return Response.json({ conversations: result.rows });
}

export async function POST(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "New conversation";
  const result = await pool.query(
    "INSERT INTO conversations (workspace_id, created_by, title) VALUES ($1, $2, $3) RETURNING id, title, status, created_at, updated_at",
    [context.workspace.id, context.user.id, title || "New conversation"],
  );
  return Response.json({ conversation: result.rows[0] }, { status: 201 });
}
