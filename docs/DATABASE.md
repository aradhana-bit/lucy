# Lucy AI — Database Architecture

## Decision

Lucy uses PostgreSQL as its relational system of record. A dedicated Neon Free-plan project (`lucy-ai`) has been provisioned in AWS Singapore. Its `lucy` database is connected to Neon Managed Auth. The application uses the pooled connection string for normal traffic and the direct connection string for migrations.

Schema changes are versioned SQL migrations under `drizzle/` (migration SQL is the source of truth for this foundation). Use a **direct, unpooled** Neon connection for migrations and a pooled connection for application traffic.

## Core domains

| Domain | Tables | Purpose |
| --- | --- | --- |
| Identity | `users`, `workspace_members` | User profile and workspace membership; provider credentials/sessions are added with authentication |
| Workspace | `workspaces` | Tenant boundary and ownership |
| AI workforce | `agents`, `agent_runs` | Specialist configuration and execution history |
| Work management | `projects`, `tasks` | Projects, assignments, priorities and lifecycle |
| Assistant | `conversations`, `messages` | Chat history and model usage metadata |
| Memory | `memories` | User- or agent-scoped durable memory records |
| Files | `artifacts` | File metadata and object-storage keys; binary files live in object storage |
| Governance | `audit_logs` | Workspace activity and traceability |

## Tenant isolation

Every workspace-owned record carries `workspace_id`. Composite foreign keys ensure project and agent assignments cannot accidentally cross workspace boundaries. Application queries must always scope workspace-owned data to a workspace the authenticated user belongs to. Add PostgreSQL row-level security policies before exposing direct client database access; the application server remains the only database client in the planned architecture.

## Security and data handling

- Never commit `.env.local` or database credentials.
- Use a pooled connection for normal serverless application queries and a direct connection for migrations.
- Keep uploaded file bytes in object storage; store only metadata and storage keys in `artifacts`.
- Keep provider secrets out of agent configuration and browser responses.
- Authentication identities, sessions, password/OAuth handling, and authorization enforcement are implemented in the dedicated authentication phase.
- Memory records need retention, deletion, and user-control workflows before production use.
- Audit logs should avoid storing secrets, raw credentials, or unnecessary personal data.

## Migration

Initial schema: `0001_initial_schema.sql`.

The migration has not been executed against a database. Review it and apply it only after a Neon project and connection are explicitly selected and configured. Do not paste connection strings into GitHub or chat.

## Next phase

Authentication and authorization: connect the identity provider to `users` and `workspace_members`, enforce workspace membership on every server-side operation, and add tests for cross-workspace access denial.
