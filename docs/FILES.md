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

The private bucket and branch-scoped read/write credential are provisioned. The credential is stored in Vercel environment variables and expires after one year. The app uses the AWS S3 SDK server-side to create five-minute presigned PUT and GET URLs. The browser never receives the storage credentials. The app verifies uploaded object size and MIME type before marking an artifact ready.

Do not switch the bucket to `public_read` for private user documents.
