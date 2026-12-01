import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";
import { getStorageBucket, getStorageClient } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const rows = await sql`SELECT name, storage_key, metadata->>'status' AS status FROM artifacts WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id} LIMIT 1`;
  if (!rows.length) return Response.json({ error: "File not found." }, { status: 404 });
  if (rows[0].status !== "ready") return Response.json({ error: "File upload is not complete." }, { status: 409 });
  const name = String(rows[0].name).replace(/[\r\n"\\]/g, "_");
  const command = new GetObjectCommand({ Bucket: getStorageBucket(), Key: rows[0].storage_key as string, ResponseContentDisposition: `attachment; filename="${name}"` });
  const url = await getSignedUrl(getStorageClient(), command, { expiresIn: 300 });
  return Response.json({ url, expiresIn: 300 });
}