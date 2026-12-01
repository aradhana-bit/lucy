import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });

  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let body: { title?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 100) : "New conversation";
  const workspaceId = await ensureUserWorkspace({
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
  });
  const sql = getDb();
  const rows = await sql`
    INSERT INTO conversations (workspace_id, created_by, title)
    VALUES (${workspaceId}, ${session.user.id}, ${title || "New conversation"})
    RETURNING id
  `;

  return Response.json({ conversationId: rows[0].id });
}
