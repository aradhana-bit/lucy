import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

const allowedStatuses = ["planning", "active", "on_hold", "completed", "archived"];

export async function PATCH(request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";
  if (!allowedStatuses.includes(status)) return Response.json({ error: "Invalid project status." }, { status: 400 });
  const result = await pool.query(
    "UPDATE projects SET status = $3, updated_at = now() WHERE id = $1 AND workspace_id = $2 RETURNING id, name, description, status, due_at, created_at, updated_at",
    [id, context.workspace.id, status],
  );
  if (!result.rows[0]) return Response.json({ error: "Project not found." }, { status: 404 });
  return Response.json({ project: result.rows[0] });
}
