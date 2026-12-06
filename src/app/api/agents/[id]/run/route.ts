import { getAppContext } from "@/lib/workspace";
import { pool } from "@/lib/db";
import { generateLucyResponse } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request, route: { params: Promise<{ id: string }> }) {
  const context = await getAppContext();
  if (!context) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await route.params;
  const body = await request.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (prompt.length < 3 || prompt.length > 6000) return Response.json({ error: "Describe the work in 3 to 6000 characters." }, { status: 400 });

  const agentResult = await pool.query("SELECT id, name, specialty, instructions FROM agents WHERE id = $1 AND workspace_id = $2 AND status = 'active'", [id, context.workspace.id]);
  const agent = agentResult.rows[0];
  if (!agent) return Response.json({ error: "Active specialist not found." }, { status: 404 });

  const run = await pool.query(
    "INSERT INTO agent_runs (workspace_id, agent_id, status, input, started_at) VALUES ($1, $2, 'running', $3::jsonb, now()) RETURNING id",
    [context.workspace.id, id, JSON.stringify({ prompt })],
  );

  try {
    const result = await generateLucyResponse([
      { role: "system", content: "You are " + agent.name + ", a specialist in " + agent.specialty + ". " + (agent.instructions || "") + " Be specific, structured, and honest. Do not claim to have executed external actions or accessed systems." },
      { role: "user", content: prompt },
    ]);
    await pool.query(
      "UPDATE agent_runs SET status = 'succeeded', output = $3::jsonb, finished_at = now() WHERE id = $1 AND workspace_id = $2",
      [run.rows[0].id, context.workspace.id, JSON.stringify({ content: result.content, model: result.model, provider: result.provider })],
    );
    return Response.json({ run: { id: run.rows[0].id, agent: agent.name, content: result.content, model: result.model } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The specialist could not complete this run.";
    await pool.query("UPDATE agent_runs SET status = 'failed', error = $3, finished_at = now() WHERE id = $1 AND workspace_id = $2", [run.rows[0].id, context.workspace.id, message.slice(0, 1000)]);
    return Response.json({ error: message, runId: run.rows[0].id }, { status: 503 });
  }
}
