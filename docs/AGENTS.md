# Lucy AI — Specialist Agents

## Available profiles

Lucy has a central coordinator profile and eight specialist instruction profiles:

| Agent | Responsibility |
| --- | --- |
| Lucy | Chief of staff, goal clarification, planning, and specialist selection |
| Product | Product discovery, requirements, prioritization, and roadmap |
| Research | Research design, evidence review, and uncertainty |
| Developer | Architecture, implementation guidance, and code review |
| Designer | User journeys, interaction design, accessibility, and visual systems |
| Marketing | Positioning, messaging, content, and growth experiments |
| Finance | Budgets, forecasts, and unit economics |
| Legal | General legal issue spotting and questions for qualified counsel |
| QA | Acceptance criteria, edge cases, and release readiness |

## Current implementation

- Profiles live in `src/lib/agents.ts`.
- The team directory is available at `/agents`.
- Users can choose a specialist in the chat workspace at `/ask`.
- The selected profile is passed as `agentId` to the server route.
- The server chooses the corresponding instruction profile; unknown IDs safely fall back to Lucy.
- Specialist-specific safety guidance is included in the profile instructions.

## Important boundary

These are currently prompt-specialized chat profiles, not independent autonomous workers. They do not yet have tools, private memory, task queues, execution sandboxes, or cross-agent delegation. No profile should claim it has carried out external work unless a future connected tool confirms the action.

The CEO orchestration phase will add structured task decomposition, specialist delegation, approval gates, and a traceable run history. The execution phase will add durable task state and background processing.


## Project and task integration

- Projects are workspace-scoped and managed through `/projects`.
- Each project has a task board at `/projects/[id]`.
- Tasks can be assigned to Lucy or a specialist profile and have validated priority/status values.
- Every project/task API checks the authenticated session and scopes queries by the resolved workspace.
- Chat requests persist specialist runs to `agent_runs` and link them to a workspace conversation.

These capabilities provide durable task tracking, but they do not yet execute tasks autonomously. CEO planning, approval-based task generation, tool permissions, background workers, retries, and external integrations remain separate implementation steps.
