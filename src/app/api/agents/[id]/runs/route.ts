import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(_request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const agent = await pool.query("SELECT id FROM agents WHERE id = $1 AND workspace_id = $2", [id, context.workspace.id]);
  if (!agent.rows[0]) return Response.json({ error: "Agent not found." }, { status: 404 });
  const result = await pool.query(
    "SELECT id, status, input, output, error, started_at, finished_at, created_at FROM agent_runs WHERE agent_id = $1 AND workspace_id = $2 ORDER BY created_at DESC LIMIT 10",
    [id, context.workspace.id],
  );
  return Response.json({ runs: result.rows });
}
