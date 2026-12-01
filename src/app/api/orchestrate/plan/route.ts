import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";
export const maxDuration = 45;

const planSchema = z.object({
  title: z.string().min(1).max(100),
  summary: z.string().min(1).max(1200),
  estimatedEffort: z.string().min(1).max(80),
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
  if (process.env.LUCY_AI_ENABLED !== "true" || !process.env.OPENAI_API_KEY) return Response.json({ error: "AI planning is not enabled yet." }, { status: 503 });

  let body: { idea?: string; projectId?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const idea = typeof body.idea === "string" ? body.idea.trim() : "";
  if (idea.length < 10 || idea.length > 6000) return Response.json({ error: "Describe the goal in 10 to 6,000 characters." }, { status: 400 });
  if (typeof body.projectId !== "string") return Response.json({ error: "A project ID is required." }, { status: 400 });

  let runId: string | null = null;
  let sqlClient: ReturnType<typeof getDb> | null = null;
  try {
    const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
    sqlClient = getDb();
    const sql = sqlClient;
    const rateRows = await sql`SELECT COUNT(*)::int AS count FROM agent_runs WHERE workspace_id = ${workspaceId}::uuid AND started_at > now() - interval '1 minute'`;
    if ((rateRows[0].count as number) >= 12) return Response.json({ error: "Lucy is receiving too many requests. Try again in a minute." }, { status: 429 });
    const lucyRows = await sql`SELECT id FROM agents WHERE workspace_id = ${workspaceId}::uuid AND slug = 'lucy' LIMIT 1`;
    if (!lucyRows.length) return Response.json({ error: "Lucy coordinator profile is not available." }, { status: 503 });
    const runRows = await sql`INSERT INTO agent_runs (workspace_id, agent_id, status, input, started_at) VALUES (${workspaceId}::uuid, ${lucyRows[0].id}::uuid, 'running', ${JSON.stringify({ idea, projectId: body.projectId })}::jsonb, now()) RETURNING id`;
    runId = runRows[0].id as string;
    const projects = await sql`SELECT id, name, description FROM projects WHERE id = ${body.projectId}::uuid AND workspace_id = ${workspaceId}::uuid LIMIT 1`;
    if (!projects.length) return Response.json({ error: "Project not found." }, { status: 404 });
    const project = projects[0];
    const { output, usage } = await generateText({
      model: openai.responses(process.env.OPENAI_MODEL || "gpt-6-luna"),
      output: Output.object({ schema: planSchema }),
      system: "You are Lucy, a careful CEO and chief-of-staff orchestrator. Break the goal into a realistic sequence of small, verifiable tasks. Assign each task to the best specialist profile. Do not claim any task has been executed. Use only the provided agent IDs. Prefer 3 to 8 tasks and never exceed 12. Return a plan for human approval; do not create tasks or take external actions.",
      prompt: `Project: ${project.name}\nProject context: ${project.description || "Not provided"}\nUser goal: ${idea}\nCreate a practical project plan with clear task titles, actionable descriptions, specialist assignments, and sensible priorities.`,
    });
    await sql`UPDATE agent_runs SET status = 'succeeded', output = ${JSON.stringify({ plan: output, usage })}::jsonb, finished_at = now() WHERE id = ${runId}::uuid`;
    return Response.json({ plan: output, usage: { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens } });
  } catch {
    if (sqlClient && runId) await sqlClient`UPDATE agent_runs SET status = 'failed', error = 'Plan generation failed', finished_at = now() WHERE id = ${runId}::uuid`;
    return Response.json({ error: "Lucy could not generate a plan. Please try again." }, { status: 500 });
  }
}