import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";

export async function GET() {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const conversations = await sql`
    SELECT c.id, c.title, c.status, c.created_at, c.updated_at,
      (SELECT left(m.content, 140) FROM messages m WHERE m.workspace_id = c.workspace_id AND m.conversation_id = c.id AND m.role = 'user' ORDER BY m.created_at ASC LIMIT 1) AS preview
    FROM conversations c
    WHERE c.workspace_id = ${workspaceId}::uuid AND c.created_by = ${session.user.id}
    ORDER BY c.updated_at DESC LIMIT 50
  `;
  return Response.json({ conversations });
}

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let body: { title?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 100) : "New conversation";
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    INSERT INTO conversations (workspace_id, created_by, title)
    VALUES (${workspaceId}::uuid, ${session.user.id}, ${title || "New conversation"})
    RETURNING id
  `;
  return Response.json({ conversationId: rows[0].id });
}