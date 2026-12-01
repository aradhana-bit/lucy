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
  const projects = await sql`
    SELECT p.id, p.name, p.description, p.status, p.due_at, p.created_at, p.updated_at,
      COUNT(t.id)::int AS task_count,
      COUNT(t.id) FILTER (WHERE t.status = 'completed')::int AS completed_task_count
    FROM projects p
    LEFT JOIN tasks t ON t.workspace_id = p.workspace_id AND t.project_id = p.id
    WHERE p.workspace_id = ${workspaceId}::uuid
    GROUP BY p.id
    ORDER BY p.updated_at DESC
  `;
  return Response.json({ projects });
}

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let body: { name?: string; description?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "";
  if (!name || name.length > 100) return Response.json({ error: "Project name must contain 1 to 100 characters." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    INSERT INTO projects (workspace_id, created_by, name, description)
    VALUES (${workspaceId}::uuid, ${session.user.id}, ${name}, ${description || null})
    RETURNING id, name, description, status, due_at, created_at, updated_at
  `;
  return Response.json({ project: { ...rows[0], task_count: 0, completed_task_count: 0 } }, { status: 201 });
}