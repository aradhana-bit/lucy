import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";
const priorities = ["low", "medium", "high", "urgent"];

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const tasks = await sql`
    SELECT t.id, t.title, t.description, t.status, t.priority, t.due_at, t.created_at, t.updated_at,
      a.name AS assigned_agent, a.slug AS assigned_agent_slug
    FROM tasks t
    LEFT JOIN agents a ON a.workspace_id = t.workspace_id AND a.id = t.assigned_agent_id
    WHERE t.workspace_id = ${workspaceId}::uuid AND t.project_id = ${id}::uuid
    ORDER BY CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.created_at DESC
  `;
  return Response.json({ tasks });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  let body: { title?: string; description?: string; priority?: string; assignedAgent?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "";
  const priority = body.priority || "medium";
  if (!title || title.length > 160) return Response.json({ error: "Task title must contain 1 to 160 characters." }, { status: 400 });
  if (!priorities.includes(priority)) return Response.json({ error: "Invalid task priority." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const projects = await sql`SELECT id FROM projects WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid LIMIT 1`;
  if (!projects.length) return Response.json({ error: "Project not found." }, { status: 404 });
  let agentId: string | null = null;
  if (body.assignedAgent) {
    const agents = await sql`SELECT id FROM agents WHERE workspace_id = ${workspaceId}::uuid AND slug = ${body.assignedAgent} LIMIT 1`;
    if (!agents.length) return Response.json({ error: "Agent not found in this workspace." }, { status: 404 });
    agentId = agents[0].id as string;
  }
  const rows = await sql`
    INSERT INTO tasks (workspace_id, project_id, assigned_agent_id, created_by, title, description, priority)
    VALUES (${workspaceId}::uuid, ${id}::uuid, ${agentId}::uuid, ${session.user.id}, ${title}, ${description || null}, ${priority}::task_priority)
    RETURNING id, title, description, status, priority, due_at, created_at, updated_at
  `;
  return Response.json({ task: rows[0] }, { status: 201 });
}