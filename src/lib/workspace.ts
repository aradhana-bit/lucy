import { getAgentProfiles } from "@/lib/agents";
import { getDb } from "@/lib/db";

type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
};

export async function ensureUserWorkspace(user: AuthUser): Promise<string> {
  const sql = getDb();
  const rows = await sql`
    WITH app_user AS (
      INSERT INTO users (id, email, display_name)
      VALUES (${user.id}, ${user.email}, ${user.name || user.email})
      ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            display_name = EXCLUDED.display_name,
            updated_at = now()
      RETURNING id
    ),
    existing_membership AS (
      SELECT workspace_id
      FROM workspace_members
      WHERE user_id = (SELECT id FROM app_user)
      ORDER BY joined_at ASC
      LIMIT 1
    ),
    created_workspace AS (
      INSERT INTO workspaces (name, slug, owner_id)
      SELECT 'Personal Workspace',
             'personal-' || substr(md5((SELECT id FROM app_user)), 1, 16),
             (SELECT id FROM app_user)
      WHERE NOT EXISTS (SELECT 1 FROM existing_membership)
      RETURNING id
    ),
    new_membership AS (
      INSERT INTO workspace_members (workspace_id, user_id, role)
      SELECT id, (SELECT id FROM app_user), 'owner'
      FROM created_workspace
      ON CONFLICT (workspace_id, user_id) DO NOTHING
      RETURNING workspace_id
    )
    SELECT workspace_id FROM existing_membership
    UNION ALL
    SELECT workspace_id FROM new_membership
    LIMIT 1
  `;

  const workspaceId = rows[0]?.workspace_id as string | undefined;
  if (!workspaceId) {
    throw new Error("Unable to resolve the user's workspace.");
  }

  const profiles = getAgentProfiles();
  const countRows = await sql`SELECT COUNT(*)::int AS count FROM agents WHERE workspace_id = ${workspaceId}::uuid`;
  if ((countRows[0].count as number) < profiles.length) {
  const agentProfiles = profiles.map((agent) => ({
    slug: agent.id,
    name: agent.name,
    specialty: agent.specialty,
    description: agent.description,
    instructions: agent.instructions,
  }));
  await sql`
    INSERT INTO agents (workspace_id, name, slug, specialty, description, instructions, model_provider, model_name)
    SELECT ${workspaceId}::uuid, profile.name, profile.slug, profile.specialty, profile.description, profile.instructions, 'openai', ${process.env.OPENAI_MODEL || "gpt-6-luna"}
    FROM jsonb_to_recordset(${JSON.stringify(agentProfiles)}::jsonb) AS profile(slug text, name text, specialty text, description text, instructions text)
    ON CONFLICT (workspace_id, slug) DO UPDATE
      SET name = EXCLUDED.name, specialty = EXCLUDED.specialty, description = EXCLUDED.description, instructions = EXCLUDED.instructions, updated_at = now()
  `;
  }

  return workspaceId;
}
