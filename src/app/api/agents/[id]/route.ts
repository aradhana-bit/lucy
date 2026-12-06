import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";
  if (!["active", "paused", "archived"].includes(status)) return Response.json({ error: "Invalid agent status." }, { status: 400 });
  const result = await pool.query("UPDATE agents SET status = $3, updated_at = now() WHERE id = $1 AND workspace_id = $2 RETURNING id, name, slug, specialty, description, instructions, status", [id, context.workspace.id, status]);
  if (!result.rows[0]) return Response.json({ error: "Agent not found." }, { status: 404 });
  return Response.json({ agent: result.rows[0] });
}
