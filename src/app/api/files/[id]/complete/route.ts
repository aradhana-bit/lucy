import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";
import { getStorageBucket, getStorageClient, MAX_UPLOAD_BYTES } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const artifacts = await sql`SELECT id, storage_key, mime_type, size_bytes FROM artifacts WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id} LIMIT 1`;
  if (!artifacts.length) return Response.json({ error: "File not found." }, { status: 404 });
  const artifact = artifacts[0];
  try {
    const head = await getStorageClient().send(new HeadObjectCommand({ Bucket: getStorageBucket(), Key: artifact.storage_key as string }));
    const actualSize = head.ContentLength ?? 0;
    if (actualSize < 1 || actualSize > MAX_UPLOAD_BYTES || actualSize !== Number(artifact.size_bytes)) return Response.json({ error: "Uploaded file size does not match the approved upload." }, { status: 400 });
    if (head.ContentType !== artifact.mime_type) return Response.json({ error: "Uploaded file type does not match the approved upload." }, { status: 400 });
    await sql`UPDATE artifacts SET size_bytes = ${actualSize}, metadata = jsonb_set(metadata, '{status}', '"ready"'::jsonb, true) WHERE id = ${id}::uuid AND workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id}`;
    return Response.json({ complete: true });
  } catch {
    return Response.json({ error: "The uploaded file could not be verified. Please retry the upload." }, { status: 400 });
  }
}