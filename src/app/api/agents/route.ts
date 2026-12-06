import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "specialist";
}

export async function GET() {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await pool.query("SELECT a.id, a.name, a.slug, a.specialty, a.description, a.instructions, a.status, a.created_at, (SELECT COUNT(*)::int FROM agent_runs r WHERE r.agent_id = a.id AND r.workspace_id = a.workspace_id) AS run_count, (SELECT r.status FROM agent_runs r WHERE r.agent_id = a.id AND r.workspace_id = a.workspace_id ORDER BY r.created_at DESC LIMIT 1) AS last_run_status FROM agents a WHERE a.workspace_id = $1 ORDER BY a.created_at ASC", [context.workspace.id]);
  return Response.json({ agents: result.rows });
}

export async function POST(request: Request) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const specialty = typeof body?.specialty === "string" ? body.specialty.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const instructions = typeof body?.instructions === "string" ? body.instructions.trim() : "";
  if (name.length < 2 || name.length > 60 || specialty.length < 2 || specialty.length > 100) return Response.json({ error: "Name and specialty are required." }, { status: 400 });
  if (instructions.length > 5000 || description.length > 1000) return Response.json({ error: "Agent details are too long." }, { status: 400 });
  const result = await pool.query(
    "INSERT INTO agents (workspace_id, name, slug, specialty, description, instructions) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, slug, specialty, description, instructions, status, created_at",
    [context.workspace.id, name, slugify(name) + "-" + Date.now().toString(36), specialty, description || null, instructions || null],
  );
  return Response.json({ agent: result.rows[0] }, { status: 201 });
}
