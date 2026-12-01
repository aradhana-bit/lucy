import { S3Client } from "@aws-sdk/client-s3";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function getStorageBucket() {
  const bucket = process.env.NEON_STORAGE_BUCKET;
  if (!bucket) throw new Error("NEON_STORAGE_BUCKET is not configured.");
  return bucket;
}

export function getStorageClient() {
  const { AWS_REGION, AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
  if (!AWS_REGION || !AWS_ENDPOINT_URL_S3 || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error("Neon Object Storage credentials are not configured.");
  }
  return new S3Client({
    region: AWS_REGION,
    endpoint: AWS_ENDPOINT_URL_S3,
    credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
}

export function getArtifactKind(mimeType: string, fileName: string): "document" | "image" | "code" | "spreadsheet" | "other" {
  if (mimeType.startsWith("image/")) return "image";
  if ([".csv", ".xls", ".xlsx", ".ods"].some((extension) => fileName.toLowerCase().endsWith(extension))) return "spreadsheet";
  if ([".js", ".jsx", ".ts", ".tsx", ".py", ".java", ".c", ".cpp", ".html", ".css", ".sql", ".json", ".md"].some((extension) => fileName.toLowerCase().endsWith(extension))) return "code";
  if (["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"].includes(mimeType)) return "document";
  return "other";
}