# Lucy AI — Authentication & Security

## Provider decision

Lucy has no existing identity provider. The planned provider is **Neon Managed Auth (Better Auth)** so authentication remains integrated with the planned PostgreSQL host and does not require a separate paid identity product.

This is an architecture decision, not a claim that authentication is live. The Neon project has not yet been selected/configured in this repository, the Phase 3 SQL migration has not been applied, and no Managed Auth endpoint is available to test.

## Compatibility gate

The app currently uses Next.js 15.5.x. The current `@neon/auth/next/server` integration documents an optional Next.js peer requirement of Next.js 16 or newer. Do not install the Next-specific adapter or add middleware until the app's Next.js version and the installed SDK peer requirements are reconciled.

Do not silently upgrade the framework as part of an authentication change. First confirm the deployment runtime and run the existing build/typecheck after any framework upgrade.

## Planned authentication flows

- Email and password sign-up.
- Email and password sign-in.
- Sign-out.
- Session restoration after page reload.
- Password reset and email verification.
- Protected dashboard routes.
- Server-side session checks for every protected API route and server action.
- Safe post-login redirects; never trust an arbitrary external `redirectTo` URL.

## Authorization model

Authentication answers who the user is. Authorization decides what that user may access.

- A user may access a workspace only through a matching `workspace_members` row.
- Workspace roles are `owner`, `admin`, and `member`.
- Every workspace-owned read and mutation must scope by the authenticated user's membership and the requested `workspace_id`.
- Never trust a workspace ID, role, user ID, or agent ID supplied by the browser without checking it server-side.
- Deny by default. Return 401 for no valid session and 403 for an authenticated user without permission.
- Do not expose database credentials, auth secrets, provider tokens, or raw session data to the browser.
- Keep audit events free of passwords, tokens, and other secrets.

## Required environment

The values below are placeholders. Obtain actual values from the selected Neon branch and generate the cookie secret locally. Never commit real credentials.

- `NEON_AUTH_BASE_URL`: branch-specific Neon Auth URL.
- `NEON_AUTH_COOKIE_SECRET`: random secret of at least 32 characters.
- `DATABASE_URL`: pooled application connection string, added when the database is provisioned.
- `DATABASE_URL_UNPOOLED`: direct connection string for migrations only, added when the database is provisioned.

## Enablement checklist

1. Select/create the Neon project and confirm its region is supported by Neon Auth.
2. Keep any existing project security controls; Managed Auth cannot be enabled on projects using IP Allow or Private Networking.
3. Enable Managed Auth on the intended database branch.
4. Add local, preview, and production app origins to the Auth trusted-domain allowlist.
5. Reconcile the Next.js 15 / Next.js 16 SDK compatibility gate.
6. Implement the auth client, server handler, route protection, and server-side authorization checks.
7. Test sign-up, sign-in, sign-out, reload/session restoration, wrong-password handling, password reset, and direct unauthenticated API access.
8. Configure custom SMTP before production if branded verification/reset emails are required.

## Current status

Phase 4 architecture and security requirements are documented. No live sign-up or sign-in flow is claimed until the provider is enabled, the app integration is implemented, and the verification checklist passes.
