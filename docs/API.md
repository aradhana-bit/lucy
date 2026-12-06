# Lucy AI API Reference

All application endpoints below run on the Next.js server. Except for the health check and Neon Auth proxy, application endpoints require an authenticated Neon Managed Auth session.

All workspace data is scoped using the workspace resolved from the signed-in user. Do not trust workspace IDs supplied by the browser.

## Authentication

### `/api/auth/[...path]`

Proxies Neon Managed Auth requests. It supports the Better Auth methods exposed by the installed Neon SDK.

The UI uses:
- Email/password sign-up and sign-in
- Email verification OTP
- Password reset OTP
- Sign-out and session restoration

## Health

### `GET /api/health`

Returns database connectivity without exposing connection details.

Success:
```json
{ "status": "ok", "database": "connected" }
```

## Projects

### `GET /api/projects`

Returns projects in the signed-in user's workspace, including task counts.

### `POST /api/projects`

Body:
```json
{ "name": "Launch plan", "description": "Optional project summary" }
```

### `PATCH /api/projects/:id`

Body:
```json
{ "status": "active" }
```

Allowed statuses: `planning`, `active`, `on_hold`, `completed`, `archived`.

## Tasks

### `GET /api/tasks`

Returns workspace tasks, with optional project and agent display names.

### `POST /api/tasks`

Body:
```json
{
  "title": "Prepare launch checklist",
  "description": "Optional task details",
  "projectId": "optional-project-uuid",
  "priority": "medium"
}
```

Allowed priorities: `low`, `medium`, `high`, `urgent`.

### `PATCH /api/tasks/:id`

Body may update status or priority:
```json
{ "status": "in_progress", "priority": "high" }
```

Allowed statuses: `backlog`, `todo`, `in_progress`, `in_review`, `completed`, `cancelled`.

### `DELETE /api/tasks/:id`

Deletes a task from the authenticated workspace.

## Agents

### `GET /api/agents`

Returns the workspace's specialist profiles.

### `POST /api/agents`

Body:
```json
{
  "name": "Growth Analyst",
  "specialty": "Growth strategy",
  "description": "Optional summary",
  "instructions": "Optional specialist instructions"
}
```

### `PATCH /api/agents/:id`

Body:
```json
{ "status": "paused" }
```

Allowed statuses: `active`, `paused`, `archived`.

### `POST /api/agents/:id/run`

Body:
```json
{ "prompt": "Review this product launch plan and identify risks." }
```

Creates an agent-run record and invokes the configured AI provider. Returns HTTP 503 while AI is disabled or unavailable. Agent execution is not silently simulated.

## Conversations and chat

### `GET /api/conversations`

Returns active conversations in the current workspace.

### `POST /api/conversations`

Body:
```json
{ "title": "New conversation" }
```

### `GET /api/conversations/:id`

Returns the conversation and its saved messages.

### `DELETE /api/conversations/:id`

Archives the conversation.

### `POST /api/chat`

Body:
```json
{
  "conversationId": "conversation-uuid",
  "content": "Help me plan the next release."
}
```

Invokes the configured model, then stores the user and assistant messages. Returns HTTP 503 when no AI provider is enabled. Request size is limited to 8,000 characters.

## Error responses

Application errors use a JSON object with an `error` message.

- `400` — invalid request body or unsupported status/priority
- `401` — no authenticated session
- `404` — resource does not exist in the current workspace
- `503` — database or configured AI provider unavailable

## Security expectations

- Never accept a client-supplied user ID or workspace ID as authorization.
- Always scope reads and writes to the workspace resolved from the authenticated session.
- Keep database credentials and model-provider secrets server-side.
- Add automated tests for cross-workspace access before expanding the API surface.
