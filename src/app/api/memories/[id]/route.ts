import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`
    DELETE FROM memories
    WHERE id = ${id}::uuid
      AND workspace_id = ${workspaceId}::uuid
      AND user_id = ${session.user.id}
    RETURNING id
  `;
  if (!rows.length) return Response.json({ error: "Memory not found." }, { status: 404 });
  return Response.json({ deleted: true });
}