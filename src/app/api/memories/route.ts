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
  const memories = await sql`
    SELECT id, content, category, importance, created_at, expires_at
    FROM memories
    WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${session.user.id}
      AND (expires_at IS NULL OR expires_at > now())
    ORDER BY importance DESC, updated_at DESC
  `;
  return Response.json({ memories });
}

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let body: { content?: string; category?: string; importance?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim().slice(0, 40) : "general";
  const importance = Number.isInteger(body.importance) ? body.importance as number : 3;
  if (!content || content.length > 1000) return Response.json({ error: "Memory must contain 1 to 1,000 characters." }, { status: 400 });
  if (importance < 1 || importance > 5) return Response.json({ error: "Importance must be between 1 and 5." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    INSERT INTO memories (workspace_id, user_id, content, category, importance)
    VALUES (${workspaceId}::uuid, ${session.user.id}, ${content}, ${category || "general"}, ${importance})
    RETURNING id, content, category, importance, created_at
  `;
  return Response.json({ memory: rows[0] }, { status: 201 });
}