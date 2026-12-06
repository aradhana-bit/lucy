# Lucy AI — Authentication & Security

## Provider

Lucy uses **Neon Managed Auth (Better Auth)**. The Lucy Neon project already has Managed Auth provisioned on its main branch. Email/password authentication, email verification by OTP, and password reset by OTP are enabled in the provider configuration.

The application uses:
- `@neon/auth` browser client
- `createNeonAuth` server integration
- `/api/auth/[...path]` auth proxy
- Next.js 16 `proxy.ts` route protection
- Server-side `auth.getSession()` checks in every application data API

## Implemented account flows

- Email/password sign-up
- Email/password sign-in
- Email verification OTP screen
- Resend verification code
- Password reset OTP request
- Password reset with OTP
- Sign-out
- Protected workspace routes
- Server-side session checks for project, task, agent, conversation, and chat APIs

These flows are implemented in the repository but still require end-to-end testing with a real account and mailbox before they should be described as production-verified.

## Environment

The Vercel project is configured with server-side environment variables for:
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_COOKIE_SECRET`
- `DATABASE_URL`

Local development requires the same values in `.env.local`. The cookie secret must be at least 32 characters. Never commit or expose these values.

The production Vercel origin `https://lucy-ai-lovat.vercel.app` has been added to Neon Auth's trusted origins. Add any additional production or preview origin before testing OAuth or redirects from that domain.

## Authorization model

Authentication answers who the user is. Authorization decides what they may access.

- The server resolves the signed-in Neon Auth user.
- Lucy provisions or retrieves that user's workspace.
- Every workspace-owned query uses the server-resolved `workspace_id`.
- Every resource mutation checks both resource ID and workspace ID.
- The browser cannot select another user's workspace by sending an arbitrary workspace ID.
- Return 401 when there is no session and 404 when a resource is not present in the current workspace.

Database access remains server-side. Do not expose the database connection string to browser code.

## OAuth

Google is present in the Neon Auth provider configuration using Neon's shared credentials. Those credentials are intended for development and pre-production testing. The Lucy sign-in UI currently focuses on email/password until a dedicated production Google OAuth application is configured.

## Production checklist

- [ ] Test sign-up with a real mailbox and verify the OTP.
- [ ] Test sign-in, sign-out, and session persistence after reload.
- [ ] Test password reset OTP and password change.
- [ ] Confirm unauthenticated direct API requests return 401.
- [ ] Test cross-workspace access attempts and confirm they cannot read or mutate data.
- [ ] Configure a branded SMTP provider for production emails.
- [ ] Configure a dedicated OAuth app before exposing social sign-in.
- [ ] Add automated auth and authorization tests.
- [ ] Review retention and deletion requirements for user data and conversations.

## Current status

The provider and application integration are in place. The remaining work is end-to-end verification, production email branding, and automated security tests.
