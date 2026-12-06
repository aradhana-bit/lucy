# Lucy AI — Database Architecture

## Database

Lucy uses **Neon PostgreSQL** as its relational system of record. The project has a live Neon database on its main branch. Application traffic uses the pooled `DATABASE_URL` connection string.

The database connection is only used from server-side Next.js code through the `pg` pool in `src/lib/db.ts`. It is never exposed to browser code.

## Existing tables

The live database contains these application tables:

| Domain | Tables | Purpose |
| --- | --- | --- |
| Identity | `users`, `workspace_members` | Application profile and workspace membership; Neon Auth owns passwords and sessions |
| Workspace | `workspaces` | Workspace ownership and tenant boundary |
| AI workforce | `agents`, `agent_runs` | Specialist configuration and execution history |
| Work management | `projects`, `tasks` | Projects, assignments, priorities, and task lifecycle |
| Assistant | `conversations`, `messages` | Conversation history and model metadata |
| Memory | `memories` | User- or agent-scoped memory records |
| Files | `artifacts` | File metadata and storage keys |
| Governance | `audit_logs` | Workspace activity and traceability |

Neon Managed Auth stores provider-managed identity and session data in its own `neon_auth` schema.

## Workspace isolation

- The application resolves the current user from the server-side Neon Auth session.
- The server retrieves or provisions a workspace for that user.
- Workspace-owned queries include the resolved workspace ID.
- Mutations check both the resource ID and workspace ID.
- Client requests do not determine their own authorization workspace.

The app currently uses server-side authorization and parameterized SQL. Add and test PostgreSQL row-level security policies before introducing direct client database access.

## Schema compatibility note

`drizzle/0001_initial_schema.sql` documents the original schema design. The live Neon schema has evolved beyond that file, including its identity column types and relationship definitions. **Do not apply the original SQL file to the existing database.** Compare the live schema first and create new additive, versioned migrations for future changes.

## Connection handling

- `DATABASE_URL` is the pooled connection for application traffic.
- Use a direct, unpooled connection for future schema migrations.
- Never commit connection strings or put them in client-side environment variables.
- Keep pool size conservative for serverless deployment.

## Data handling

- File bytes belong in object storage; the database stores metadata and object keys.
- AI provider credentials must never be stored in agent configuration or returned to the browser.
- Memory records need retention and deletion controls before broad production use.
- Audit events must not contain passwords, tokens, or unnecessary personal data.
- Conversation history is workspace-scoped and should support user deletion/export policies before production.

## Operational checks

- `GET /api/health` checks database connectivity without returning connection details.
- Application routes use parameterized SQL.
- Add integration tests for resource ownership, workspace boundaries, and failed database connections.
