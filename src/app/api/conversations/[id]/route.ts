import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const conversations = await sql`
    SELECT id, title, status, created_at, updated_at
    FROM conversations WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id} LIMIT 1
  `;
  if (!conversations.length) return Response.json({ error: "Conversation not found." }, { status: 404 });
  const rows = await sql`
    SELECT m.id, m.role, m.content, m.created_at, a.slug AS agent_id
    FROM messages m
    LEFT JOIN agents a ON a.workspace_id = m.workspace_id AND a.id = m.agent_id
    WHERE m.workspace_id = ${workspaceId}::uuid AND m.conversation_id = ${id}::uuid
    ORDER BY m.created_at ASC
  `;
  const messages = rows.map((row) => ({
    id: row.id,
    role: row.role === "user" ? "user" : "assistant",
    parts: [{ type: "text", text: row.content }],
    metadata: { agentId: row.agent_id ?? "lucy", createdAt: row.created_at },
  }));
  return Response.json({ conversation: conversations[0], messages });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    DELETE FROM conversations
    WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id}
    RETURNING id
  `;
  if (!rows.length) return Response.json({ error: "Conversation not found." }, { status: 404 });
  return Response.json({ deleted: true });
}