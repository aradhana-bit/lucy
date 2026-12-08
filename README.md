<div align="center">

<img src="README-BANNER.svg" alt="lucy — Building ideas into reality" width="100%" />

</div>

<div align="center">

# Lucy AI

**The AI workforce workspace for projects, tasks, conversations, and specialist agents.**

<img src="https://img.shields.io/badge/LUCY%20AI-8A304B?style=for-the-badge" alt="lucy theme" />

**[Live App](https://lucy-ai-lovat.vercel.app)** · [Repository](https://github.com/aradhana-bit/lucy) · [GitHub Profile](https://github.com/aradhana-bit)

</div>

---

## Overview

**Lucy AI** is an early-access AI workforce workspace. It brings project planning, task management, specialist role configuration, and an assistant experience into one application.

The product is being built around a central assistant and a team of focused specialists. The current application already includes account flows, protected workspace pages, persistent project and task management, and saved agent profiles. Model-backed chat and agent execution are implemented as optional server routes, but remain disabled until an AI provider is deliberately configured.

## Product areas

| Area | Current implementation |
| --- | --- |
| Landing page | Product overview and account entry points |
| Accounts | Neon Managed Auth email/password sign-up and sign-in UI |
| Email verification | OTP verification screen |
| Password recovery | Email OTP reset flow |
| Protected workspace | Session-protected application routes |
| Workspace provisioning | Creates a personal workspace and default specialist roles after first sign-in |
| Projects | Create, list, and update project status |
| Tasks | Create, list, update status and priority, and delete tasks |
| AI team | View, create, pause, and archive specialist profiles |
| Specialist execution | Server endpoint and run history support; requires an enabled model provider |
| Lucy chat | Conversation storage and chat UI; requires an enabled model provider |
| Settings | Account and workspace information |
| Health check | Database connectivity endpoint |

## Specialist roles

A new workspace is seeded with these role profiles:

- **CEO** — goals, priorities, and coordination
- **Product** — product planning and requirements
- **Research** — research and analysis
- **Developer** — software engineering
- **Designer** — UX and visual design
- **Marketing** — positioning and growth
- **Finance** — budgeting and cost analysis
- **Legal** — issue spotting and review preparation
- **QA** — test planning and quality checks

Agent profiles and instructions are stored per workspace. Their model-backed execution is disabled until a provider is configured.

## Technology stack

**Application**
- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React

**Authentication**
- Neon Managed Auth
- Better Auth client APIs through `@neon/auth`
- Email/password with OTP verification and password reset

**Database**
- Neon PostgreSQL
- `pg` connection pool
- Server-side parameterized SQL queries

**AI integration**
- OpenAI-compatible Chat Completions API
- Optional Vercel AI Gateway support
- Server-only provider credentials

## Application architecture

```mermaid
flowchart TD
    U[User] --> UI[Lucy Next.js Application]
    UI --> AUTH[Neon Managed Auth]
    UI --> P[Protected Workspace Pages]
    P --> API[Authenticated Route Handlers]
    API --> DB[(Neon PostgreSQL)]
    API --> AI[Optional AI Provider]
    AI --> CHAT[Lucy Chat]
    AI --> AG[Specialist Agent Runs]
    DB --> W[Workspace, Projects, Tasks, Agents]
    DB --> C[Conversations and Messages]
```

The database is accessed only from server-side route handlers and server components. Workspace-owned queries are scoped to the authenticated user's workspace.

## Project structure

```text
lucy/
├── docs/
│   ├── API.md
│   ├── AUTHENTICATION.md
│   └── DATABASE.md
├── drizzle/
│   └── 0001_initial_schema.sql
├── src/
│   ├── app/
│   │   ├── (workspace)/
│   │   │   ├── agents/
│   │   │   ├── chat/
│   │   │   ├── dashboard/
│   │   │   ├── projects/
│   │   │   ├── settings/
│   │   │   └── tasks/
│   │   ├── api/
│   │   │   ├── agents/
│   │   │   ├── auth/
│   │   │   ├── chat/
│   │   │   ├── conversations/
│   │   │   ├── health/
│   │   │   ├── projects/
│   │   │   └── tasks/
│   │   ├── auth/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   └── lib/
│       ├── auth/
│       ├── ai.ts
│       ├── db.ts
│       └── workspace.ts
├── proxy.ts
├── package.json
└── tsconfig.json
```

## Getting started

### Prerequisites

- Node.js 22 or later
- npm
- A Neon project with Managed Auth enabled

### 1. Clone the repository

```bash
git clone https://github.com/aradhana-bit/lucy.git
cd lucy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local`.

**Windows PowerShell**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**
```bash
cp .env.example .env.local
```

Required server-side values:

- `DATABASE_URL` — pooled Neon PostgreSQL connection string
- `NEON_AUTH_BASE_URL` — Neon Managed Auth URL for the selected branch
- `NEON_AUTH_COOKIE_SECRET` — random secret of at least 32 characters

Never commit `.env.local` or expose secrets in client-side variables.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/auth/sign-up` | Create an account |
| `/auth/sign-in` | Sign in |
| `/auth/verify-email` | Verify email with an OTP |
| `/auth/forgot-password` | Request a password reset code |
| `/auth/reset-password` | Set a new password with an OTP |
| `/dashboard` | Workspace overview |
| `/projects` | Project management |
| `/tasks` | Task management |
| `/agents` | Specialist role management and run interface |
| `/chat` | Lucy conversations |
| `/settings` | Account and workspace information |

## API overview

See [API Reference](docs/API.md) for request and response details.

| Endpoint | Purpose |
| --- | --- |
| `/api/auth/*` | Neon Managed Auth proxy |
| `/api/health` | Database health check |
| `/api/projects` | Project CRUD operations |
| `/api/tasks` | Task CRUD operations |
| `/api/agents` | Specialist profile management |
| `/api/agents/:id/run` | Execute a specialist with the configured model |
| `/api/conversations` | Conversation management |
| `/api/chat` | Generate and save Lucy chat responses |

All application data endpoints require a valid session and scope data to the user's workspace.

## AI provider setup

AI calls are **disabled by default**. To start with the free Gemini API tier, create an API key in [Google AI Studio](https://aistudio.google.com/api-keys), then add these server-side environment variables in Vercel:

```env
LUCY_AI_ENABLED=true
GEMINI_API_KEY=your-server-side-key
GEMINI_MODEL=gemini-3.1-flash-lite
```

The Gemini Developer API offers a free tier with limited model access and rate limits. Free-tier requests may be used by Google to improve its products. Check the current [Gemini API pricing and free-tier limits](https://ai.google.dev/gemini-api/docs/pricing) before use. Do not enable billing or switch to paid models unless you deliberately choose to.

Optional paid providers remain supported through OpenAI or Vercel AI Gateway. Never put provider credentials in browser code or commit them to the repository.

## Database notes

Neon already contains the application's core tables, including users, workspaces, workspace members, agents, projects, tasks, conversations, messages, agent runs, memories, artifacts, and audit logs.

The SQL file under `drizzle/` documents the initial schema design. The live database schema has evolved beyond that original file; do not re-run it against an existing database. See [Database Architecture](docs/DATABASE.md).

## Security

- Authentication is handled by Neon Managed Auth.
- Protected pages use the Next.js proxy integration.
- Every data API checks the server-side session.
- Workspace queries include the authenticated workspace ID.
- SQL uses parameterized queries.
- Database and AI credentials remain server-side.
- AI execution stays disabled unless explicitly configured.

## Development status

Lucy AI is in active development. The main workspace workflows are implemented, while automated tests, production email branding, advanced authorization controls, richer agent tools, and live model-provider verification remain on the roadmap.

<div align="center">

**Built with curiosity, ambition, and a commitment to thoughtful engineering.**

</div>
