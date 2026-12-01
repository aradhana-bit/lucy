# Lucy AI — Deployment

## Vercel project

- Project: `lucy-ai`
- Framework: Next.js
- Runtime Node version: 22.x
- Serverless function region: Singapore (`sin1`), near the Neon database region.
- Git repository: `aradhana-bit/lucy`
- Production branch remains `main`; work on `phase-04-auth-security` is deployed as a preview.
- Preview deployments are protected by Vercel Authentication. Production is configured for public access when a production deployment is created.

## Environment variables

Configured in Vercel for Development, Preview, and Production:

- `DATABASE_URL` — pooled Neon connection (sensitive).
- `DATABASE_URL_UNPOOLED` — direct Neon connection (sensitive).
- `NEON_AUTH_BASE_URL` — branch Managed Auth URL.
- `NEON_AUTH_COOKIE_SECRET` — randomly generated server-only secret (sensitive).
- `NEON_PROJECT_ID` and `NEON_BRANCH_ID`.
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` — scoped Neon Object Storage credential (sensitive, one-year expiry).\n- `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, and `NEON_STORAGE_BUCKET`.\n- `OPENAI_MODEL=gpt-6-luna`.
- `LUCY_AI_ENABLED=false`.

No OpenAI API key has been configured. Keep `LUCY_AI_ENABLED=false` until a valid key is added and usage limits/rate limits are ready.

## Preview deployment

A successful preview deployment has been produced from the development branch. Use the Vercel project dashboard for the current deployment URL; deployment-specific URLs change on every build. The stable branch alias is configured as a Neon Auth trusted origin. Preview and production currently share the main Neon branch; before inviting external testers or storing real user data, create a dedicated preview branch with its own Auth endpoint and storage endpoint, then scope Vercel Preview/Development variables to it.

## Production launch checklist

- [ ] Create an isolated Neon preview branch and point Vercel Preview/Development environment variables at it.\n- [ ] Merge the reviewed development branch into `main`.
- [ ] Confirm a production deployment builds successfully.
- [ ] Verify the production domain is listed as a Neon Auth trusted origin.
- [ ] Test sign-up, email OTP verification, sign-in, session refresh, and sign-out.
- [ ] Confirm protected routes and API endpoints reject unauthenticated requests.
- [ ] Verify workspace isolation with two test accounts.
- [ ] Configure custom SMTP and branded auth emails.
- [ ] Configure OpenAI API key, spend limits, and per-user rate limiting.
- [ ] Enable AI only after the security checks pass.
- [ ] Test chat persistence, memory CRUD, project/task CRUD, and approved plan generation.
- [ ] Finish private object upload/download signing and retention.
- [ ] Add monitoring, backups, incident response, and rollback notes.

## Important

A successful preview build is not the same as a verified production launch. Sign-up and AI generation have not been end-to-end tested with a real user account and OpenAI key.
