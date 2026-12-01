import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";
const projectStatuses = ["planning", "active", "on_hold", "completed", "archived"];

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    SELECT id, name, description, status, due_at, created_at, updated_at
    FROM projects WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid LIMIT 1
  `;
  if (!rows.length) return Response.json({ error: "Project not found." }, { status: 404 });
  return Response.json({ project: rows[0] });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  let body: { name?: string; description?: string; status?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  if (body.status && !projectStatuses.includes(body.status)) return Response.json({ error: "Invalid project status." }, { status: 400 });
  if (body.name !== undefined && (!body.name.trim() || body.name.trim().length > 100)) return Response.json({ error: "Project name must contain 1 to 100 characters." }, { status: 400 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    UPDATE projects SET
      name = COALESCE(${body.name?.trim() ?? null}, name),
      description = COALESCE(${body.description?.trim().slice(0, 2000) ?? null}, description),
      status = COALESCE(${body.status ?? null}::project_status, status),
      updated_at = now()
    WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid
    RETURNING id, name, description, status, due_at, created_at, updated_at
  `;
  if (!rows.length) return Response.json({ error: "Project not found." }, { status: 404 });
  return Response.json({ project: rows[0] });
}