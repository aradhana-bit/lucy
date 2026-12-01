import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";
const statuses = ["backlog", "todo", "in_progress", "in_review", "completed", "cancelled"];
const priorities = ["low", "medium", "high", "urgent"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  let body: { title?: string; description?: string; status?: string; priority?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  if (body.status && !statuses.includes(body.status)) return Response.json({ error: "Invalid task status." }, { status: 400 });
  if (body.priority && !priorities.includes(body.priority)) return Response.json({ error: "Invalid task priority." }, { status: 400 });
  if (body.title !== undefined && (!body.title.trim() || body.title.trim().length > 160)) return Response.json({ error: "Task title must contain 1 to 160 characters." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    UPDATE tasks SET
      title = COALESCE(${body.title?.trim() ?? null}, title),
      description = COALESCE(${body.description?.trim().slice(0, 2000) ?? null}, description),
      status = COALESCE(${body.status ?? null}::task_status, status),
      priority = COALESCE(${body.priority ?? null}::task_priority, priority),
      completed_at = CASE WHEN COALESCE(${body.status ?? null}::task_status, status) = 'completed' THEN COALESCE(completed_at, now()) ELSE NULL END,
      updated_at = now()
    WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid
    RETURNING id, title, description, status, priority, due_at, completed_at, created_at, updated_at
  `;
  if (!rows.length) return Response.json({ error: "Task not found." }, { status: 404 });
  return Response.json({ task: rows[0] });
}