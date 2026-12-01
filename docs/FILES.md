# Lucy AI — Files and Object Storage

## Storage provisioned

Lucy has a dedicated Neon Object Storage bucket on its AWS Singapore database branch:

- Bucket: `lucy-user-files`
- Access: `private`
- Endpoint: branch-scoped Neon S3 endpoint
- Region: `ap-southeast-1`

The existing `artifacts` table stores workspace/project ownership, file name, artifact kind, storage key, MIME type, size, and metadata. Store object keys in Postgres; do not store file bytes in database rows.

## Security model

- Keep the bucket private.
- Verify the signed-in user and workspace membership before creating, reading, or deleting an artifact.
- Generate short-lived presigned URLs server-side.
- Use random, non-guessable object keys; never trust a client-supplied workspace prefix.
- Validate allowed MIME types and maximum upload sizes before issuing upload permissions.
- Check that the object key belongs to the artifact row before issuing a download URL.
- Delete metadata and object storage entries through a coordinated cleanup workflow.
- Do not expose S3 credentials or long-lived signing credentials to the browser.

## Remaining implementation

The private bucket is provisioned, but the Vercel app does not yet have branch-scoped S3 signing credentials. Neon MCP can create one-off presigned URLs, but that is not an app runtime integration. Before shipping uploads, add a server-side signing service (or a Neon Function with branch-injected S3 credentials), then implement upload/download UI and verify workspace ownership.

Do not switch the bucket to `public_read` for private user documents.
