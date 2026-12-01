import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";
import { getStorageBucket, getStorageClient } from "@/lib/storage";

export const runtime = "nodejs";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`SELECT storage_key FROM artifacts WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id} LIMIT 1`;
  if (!rows.length) return Response.json({ error: "File not found." }, { status: 404 });
  await getStorageClient().send(new DeleteObjectCommand({ Bucket: getStorageBucket(), Key: rows[0].storage_key as string }));
  await sql`DELETE FROM artifacts WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id}`;
  return Response.json({ deleted: true });
}