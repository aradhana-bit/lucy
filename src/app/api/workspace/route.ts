import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 80) return Response.json({ error: "Workspace name must be between 2 and 80 characters." }, { status: 400 });

  const membership = await pool.query("SELECT role FROM workspace_members WHERE workspace_id = $1 AND user_id = $2", [context.workspace.id, context.user.id]);
  if (!["owner", "admin"].includes(membership.rows[0]?.role)) return Response.json({ error: "You do not have permission to rename this workspace." }, { status: 403 });

  const result = await pool.query("UPDATE workspaces SET name = $3, updated_at = now() WHERE id = $1 AND owner_id = $2 RETURNING id, name, slug", [context.workspace.id, context.user.id, name]);
  if (!result.rows[0]) return Response.json({ error: "Workspace not found or you are not its owner." }, { status: 404 });
  return Response.json({ workspace: result.rows[0] });
}
