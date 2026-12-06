import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

const priorities = ["low", "medium", "high", "urgent"];

export async function GET() {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await pool.query(
    "SELECT t.id, t.title, t.description, t.status, t.priority, t.project_id, t.assigned_agent_id, t.due_at, t.created_at, t.updated_at, p.name AS project_name, a.name AS agent_name FROM tasks t LEFT JOIN projects p ON p.id = t.project_id AND p.workspace_id = t.workspace_id LEFT JOIN agents a ON a.id = t.assigned_agent_id AND a.workspace_id = t.workspace_id WHERE t.workspace_id = $1 ORDER BY CASE t.status WHEN 'in_progress' THEN 0 WHEN 'todo' THEN 1 WHEN 'in_review' THEN 2 WHEN 'backlog' THEN 3 WHEN 'completed' THEN 4 ELSE 5 END, t.updated_at DESC",
    [context.workspace.id],
  );
  return Response.json({ tasks: result.rows });
}

export async function POST(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const projectId = typeof body?.projectId === "string" && body.projectId ? body.projectId : null;
  const priority = priorities.includes(body?.priority) ? body.priority : "medium";
  if (title.length < 2 || title.length > 180) return Response.json({ error: "Task title must be between 2 and 180 characters." }, { status: 400 });
  if (description.length > 2000) return Response.json({ error: "Task description must be under 2000 characters." }, { status: 400 });
  if (projectId) {
    const project = await pool.query("SELECT id FROM projects WHERE id = $1 AND workspace_id = $2", [projectId, context.workspace.id]);
    if (!project.rows[0]) return Response.json({ error: "Selected project was not found in this workspace." }, { status: 400 });
  }
  const result = await pool.query(
    "INSERT INTO tasks (workspace_id, project_id, created_by, title, description, status, priority) VALUES ($1, $2, $3, $4, $5, 'todo', $6) RETURNING id, title, description, status, priority, project_id, created_at, updated_at",
    [context.workspace.id, projectId, context.user.id, title, description || null, priority],
  );
  const project = projectId ? await pool.query("SELECT name FROM projects WHERE id = $1 AND workspace_id = $2", [projectId, context.workspace.id]) : null;
  return Response.json({ task: { ...result.rows[0], project_name: project?.rows[0]?.name || null, agent_name: null } }, { status: 201 });
}
