import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";

const approvalSchema = z.object({
  projectId: z.string().uuid(),
  tasks: z.array(z.object({
    title: z.string().min(1).max(160),
    description: z.string().min(1).max(1000),
    agentId: z.enum(["lucy", "product", "research", "developer", "designer", "marketing", "finance", "legal", "qa"]),
    priority: z.enum(["low", "medium", "high", "urgent"]),
  })).min(1).max(12),
});

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = approvalSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "The approved plan is invalid." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const projects = await sql`SELECT id FROM projects WHERE id = ${parsed.data.projectId}::uuid AND workspace_id = ${workspaceId}::uuid LIMIT 1`;
  if (!projects.length) return Response.json({ error: "Project not found." }, { status: 404 });
  const rows = await sql`
    WITH proposed AS (
      SELECT * FROM jsonb_to_recordset(${JSON.stringify(parsed.data.tasks)}::jsonb)
        AS p(title text, description text, agentId text, priority text)
    ),
    valid_agents AS (
      SELECT p.*, a.id AS assigned_agent_id
      FROM proposed p
      JOIN agents a ON a.workspace_id = ${workspaceId}::uuid AND a.slug = p.agentId
    ),
    inserted AS (
      INSERT INTO tasks (workspace_id, project_id, assigned_agent_id, created_by, title, description, priority)
      SELECT ${workspaceId}::uuid, ${parsed.data.projectId}::uuid, assigned_agent_id, ${session.user.id}, title, description, priority::task_priority
      FROM valid_agents
      WHERE (SELECT COUNT(*) FROM valid_agents) = (SELECT COUNT(*) FROM proposed)
      RETURNING id, title, description, status, priority, assigned_agent_id
    )
    SELECT
      (SELECT COUNT(*)::int FROM proposed) AS requested_count,
      (SELECT COUNT(*)::int FROM inserted) AS created_count,
      COALESCE((SELECT json_agg(inserted) FROM inserted), '[]'::json) AS tasks
  `;
  const result = rows[0];
  if (result.created_count !== result.requested_count) return Response.json({ error: "One or more specialist profiles are unavailable. No tasks were created." }, { status: 400 });
  return Response.json({ created: result.created_count, tasks: result.tasks }, { status: 201 });
}