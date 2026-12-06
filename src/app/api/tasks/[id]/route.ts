import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

const statuses = ["backlog", "todo", "in_progress", "in_review", "completed", "cancelled"];
const priorities = ["low", "medium", "high", "urgent"];

export async function PATCH(request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : null;
  const priority = typeof body?.priority === "string" ? body.priority : null;
  if (status && !statuses.includes(status)) return Response.json({ error: "Invalid task status." }, { status: 400 });
  if (priority && !priorities.includes(priority)) return Response.json({ error: "Invalid task priority." }, { status: 400 });
  if (!status && !priority) return Response.json({ error: "No valid task changes were provided." }, { status: 400 });
  const result = await pool.query(
    "UPDATE tasks SET status = COALESCE($3, status), priority = COALESCE($4, priority), completed_at = CASE WHEN $3 = 'completed' THEN now() WHEN $3 IS NOT NULL THEN NULL ELSE completed_at END, updated_at = now() WHERE id = $1 AND workspace_id = $2 RETURNING id, title, description, status, priority, project_id, created_at, updated_at",
    [id, context.workspace.id, status, priority],
  );
  if (!result.rows[0]) return Response.json({ error: "Task not found." }, { status: 404 });
  return Response.json({ task: result.rows[0] });
}

export async function DELETE(_request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const result = await pool.query("DELETE FROM tasks WHERE id = $1 AND workspace_id = $2 RETURNING id", [id, context.workspace.id]);
  if (!result.rows[0]) return Response.json({ error: "Task not found." }, { status: 404 });
  return Response.json({ success: true });
}
