# Lucy AI — Phase Roadmap

| Phase | Scope | Status |
|---|---|---|
| 01 | Project foundation and framework | Complete |
| 02 | Workspace dashboard and specialist directory | Complete |
| 03 | PostgreSQL schema, migrations, tenant boundaries | Complete |
| 04 | Neon Managed Auth, email verification, sessions, protected routes | Implemented; end-to-end test pending |
| 05 | OpenAI streaming chat | Implemented; disabled until API key is configured |
| 06 | Conversation history and user-controlled memory | Implemented |
| 07 | Specialist profiles and read-only workspace tools | Implemented |
| 08 | CEO planning and task orchestration | Draft plans plus explicit human approval implemented |
| 09 | Projects and task management | Implemented |
| 10 | Private file storage and artifact management | Implemented; browser upload still needs end-to-end verification |
| 11 | Lint, typecheck, unit tests, production build | CI implemented and passing on the current application snapshot |
| 12 | Vercel deployment and launch | Preview deployment ready; production launch checks pending |

## What is intentionally not enabled yet

- OpenAI generation: no API key has been provided, so `LUCY_AI_ENABLED=false`.
- Autonomous external actions: specialist agents have read-only project/task tools; plans create tasks only after user approval.
- Production data: Preview and Production currently share the main Neon branch. Isolate Preview before external testing.
- Live launch: test account sign-up/OTP, browser uploads, downloads, and account isolation before merging to `main`.

## Next release gate

The next gate is an end-to-end verification pass using a real test account and browser. After that, isolate the Preview Neon branch, configure OpenAI usage limits, and merge the reviewed PR to `main` for the public production deployment.
