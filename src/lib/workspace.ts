import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";

export type AppUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
};

export type Workspace = {
  id: string;
  name: string;
  slug: string;
};

const defaultAgents = [
  ["CEO", "Leadership", "Coordinates goals, priorities, and the overall direction of work.", "Help the user clarify goals, set priorities, and coordinate work across specialist roles."],
  ["Product", "Product strategy", "Turns ideas into product plans and clear requirements.", "Help define users, problems, product scope, requirements, and measurable outcomes."],
  ["Research", "Research and analysis", "Finds useful context, compares options, and summarizes evidence.", "Break down research questions, compare options, identify assumptions, and summarize findings."],
  ["Developer", "Software engineering", "Plans implementation and helps solve technical problems.", "Help design software, explain implementation choices, debug issues, and plan maintainable code."],
  ["Designer", "Product design", "Shapes clear, accessible, and thoughtful user experiences.", "Help with UX flows, information architecture, accessibility, and visual design decisions."],
  ["Marketing", "Marketing and growth", "Plans positioning, communication, and audience growth.", "Help define positioning, audiences, messaging, content plans, and growth experiments."],
  ["Finance", "Finance planning", "Organizes budgets, costs, and financial assumptions.", "Help structure budgets, compare costs, and explain financial assumptions without claiming to be a financial adviser."],
  ["Legal", "Legal operations", "Highlights legal questions and areas that need qualified review.", "Identify potential legal issues and questions for a qualified professional; do not present output as legal advice."],
  ["QA", "Quality assurance", "Checks requirements, edge cases, and release readiness.", "Create test plans, find edge cases, review acceptance criteria, and assess release readiness."],
];

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "workspace";
}

export async function getSessionUser(): Promise<AppUser | null> {
  const result = await auth.getSession();
  const user = result.data?.user;
  if (!user?.id || !user.email) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name || user.email.split("@")[0],
    image: user.image || null,
  };
}

export async function ensureWorkspaceForUser(user: AppUser): Promise<Workspace> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO users (id, email, display_name, avatar_url) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, display_name = EXCLUDED.display_name, avatar_url = EXCLUDED.avatar_url, updated_at = now()",
      [user.id, user.email, user.name, user.image],
    );

    let result = await client.query(
      "SELECT w.id, w.name, w.slug FROM workspaces w JOIN workspace_members m ON m.workspace_id = w.id WHERE m.user_id = $1 ORDER BY w.created_at ASC LIMIT 1",
      [user.id],
    );

    let workspace: Workspace;
    if (result.rows[0]) {
      workspace = result.rows[0] as Workspace;
    } else {
      const slug = slugify(user.name) + "-" + randomUUID().slice(0, 8);
      result = await client.query(
        "INSERT INTO workspaces (name, slug, owner_id) VALUES ($1, $2, $3) RETURNING id, name, slug",
        [user.name + "'s workspace", slug, user.id],
      );
      workspace = result.rows[0] as Workspace;
      await client.query(
        "INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ($1, $2, 'owner') ON CONFLICT (workspace_id, user_id) DO NOTHING",
        [workspace.id, user.id],
      );
    }

    const agentCount = await client.query("SELECT COUNT(*)::int AS count FROM agents WHERE workspace_id = $1", [workspace.id]);
    if (agentCount.rows[0].count < defaultAgents.length) {
      for (const [name, specialty, description, instructions] of defaultAgents) {
        const agentSlug = slugify(name);
        await client.query(
          "INSERT INTO agents (workspace_id, name, slug, specialty, description, instructions) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (workspace_id, slug) DO NOTHING",
          [workspace.id, name, agentSlug, specialty, description, instructions],
        );
      }
    }

    await client.query("COMMIT");
    return workspace;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getAppContext() {
  const user = await getSessionUser();
  if (!user) return null;
  const existing = await pool.query(
    "SELECT w.id, w.name, w.slug FROM workspaces w JOIN workspace_members m ON m.workspace_id = w.id WHERE m.user_id = $1 ORDER BY w.created_at ASC LIMIT 1",
    [user.id],
  );
  const workspace = existing.rows[0] as Workspace | undefined;
  return { user, workspace: workspace || await ensureWorkspaceForUser(user) };
}
