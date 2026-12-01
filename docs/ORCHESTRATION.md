# Lucy AI — CEO Orchestration

## Flow

1. A signed-in user selects a project and describes the desired outcome.
2. Lucy's coordinator profile generates a schema-validated plan.
3. The plan contains a title, summary, effort estimate, and 1–12 specialist tasks.
4. The UI displays every task, specialist assignment, and priority for review.
5. The user explicitly approves the plan.
6. The approval endpoint validates the project and every specialist, then creates all tasks in one SQL statement.
7. Chat and planning executions are recorded in `agent_runs`.

## Safety boundaries

- Planning is advisory; it does not execute external actions.
- No task is created before the user clicks the approval action.
- The approval endpoint re-checks the user's session, workspace, project ownership, task schema, and agent IDs.
- Task assignment is limited to the workspace's seeded specialist profiles.
- The model cannot invent a new agent ID or arbitrary priority.
- The app does not claim a task has been completed merely because it was planned or created.

## Rate limits

The chat endpoint enforces a database-backed limit of 12 AI runs per workspace per minute and a daily token ceiling based on persisted message usage. The plan endpoint shares the per-minute run limit.

These are baseline guardrails. Production should add per-user quotas, billing-aware spend limits, provider usage monitoring, abuse detection, and configurable workspace budgets.

## Current boundary

The coordinator can generate and approve a structured task plan. Specialist workers do not yet have external tools, background execution, retries, sandboxed code execution, or autonomous delegation. Those capabilities must be added behind explicit permissions and auditable execution records.
