import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ensureUserWorkspace } from "@/lib/workspace";
import { getArtifactKind, getStorageBucket, getStorageClient, MAX_UPLOAD_BYTES } from "@/lib/storage";

export const runtime = "nodejs";
const allowedMimeTypes = new Set([
  "application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain", "text/markdown", "text/csv", "application/json",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/msword", "application/vnd.ms-excel", "text/html", "text/css", "application/javascript",
]);

export async function GET() {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  const files = await sql`
    SELECT id, name, kind, mime_type, size_bytes, created_at, metadata->>'status' AS status
    FROM artifacts
    WHERE workspace_id = ${workspaceId}::uuid AND created_by = ${session.user.id}
    ORDER BY created_at DESC LIMIT 100
  `;
  return Response.json({ files });
}

export async function POST(request: Request) {
  if (!auth) return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let body: { name?: string; mimeType?: string; size?: number; projectId?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 180) : "";
  const mimeType = typeof body.mimeType === "string' ? body.mimeType : "";
  const size = Number(body.size);
  if (!name || name.length > 180) return Response.json({ error: "File name is required." }, { status: 400 });
  if (!allowedMimeTypes.has(mimeType)) return Response.json({ error: "This file type is not supported." }, { status: 415 });
  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) return Response.json({ error: "Files must be smaller than 10 MB." }, { status: 413 });
  const workspaceId = await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const sql = getDb();
  if (body.projectId) {
    const projects = await sql`SELECT id FROM projects WHERE id = ${body.projectId}::uuid AND workspace_id = ${workspaceId}::uuid LIMIT 1`;
    if (!projects.length) return Response.json({ error: "Project not found." }, { status: 404 });
  }
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageKey = `${workspaceId}/${session.user.id}/${crypto.randomUUID()}-${safeName}`;
  const kind = getArtifactKind(mimeType, name);
  const rows = await sql`
    INSERT INTO artifacts (workspace_id, project_id, created_by, name, kind, storage_key, mime_type, size_bytes, metadata)
    VALUES (${workspaceId}::uuid, ${body.projectId ?? null}::uuid, ${session.user.id}, ${name}, ${kind}::artifact_kind, ${storageKey}, ${mimeType}, ${size}, '{"status":"pending"}'::jsonb)
    RETURNING id
  `;
  const artifactId = rows[0].id as string;
  const command = new PutObjectCommand({ Bucket: getStorageBucket(), Key: storageKey, ContentType: mimeType, Metadata: { artifactId } });
  const uploadUrl = await getSignedUrl(getStorageClient(), command, { expiresIn: 300 });
  return Response.json({ artifactId, uploadUrl, expiresIn: 300 }, { status: 201 });
}