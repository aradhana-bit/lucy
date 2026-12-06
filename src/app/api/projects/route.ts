import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await pool.query(
    "SELECT p.id, p.name, p.description, p.status, p.due_at, p.created_at, p.updated_at, COUNT(t.id)::int AS task_count FROM projects p LEFT JOIN tasks t ON t.project_id = p.id AND t.workspace_id = p.workspace_id WHERE p.workspace_id = $1 GROUP BY p.id ORDER BY p.updated_at DESC",
    [context.workspace.id],
  );
  return Response.json({ projects: result.rows });
}

export async function POST(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (name.length < 2 || name.length > 100) return Response.json({ error: "Project name must be between 2 and 100 characters." }, { status: 400 });
  if (description.length > 1000) return Response.json({ error: "Description must be under 1000 characters." }, { status: 400 });
  const result = await pool.query(
    "INSERT INTO projects (workspace_id, created_by, name, description, status) VALUES ($1, $2, $3, $4, 'planning') RETURNING id, name, description, status, due_at, created_at, updated_at",
    [context.workspace.id, context.user.id, name, description || null],
  );
  return Response.json({ project: { ...result.rows[0], task_count: 0 } }, { status: 201 });
}
