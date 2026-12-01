# Lucy AI

**The AI Workforce That Builds Your Business.**

Lucy AI is being developed as an AI workforce platform with a central assistant, specialized agents, and a unified workspace for projects and execution.

## Technology

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS
- Lucide React
- Neon PostgreSQL and Managed Auth (Better Auth)
- Vercel AI SDK with the OpenAI provider
- Tailwind CSS and Lucide React
- ESLint

Neon PostgreSQL and Managed Auth are provisioned. The app includes sign-up/sign-in flows, a protected dashboard, first-login workspace provisioning, a guarded streaming AI chat foundation, and specialist profiles.

## Requirements

- Node.js 20.9 or later
- npm

## Getting started

1. Clone the repository:

   ```bash
   git clone https://github.com/aradhana-bit/lucy.git
   cd lucy
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |

## Project structure

```text
src/
├── app/          # App Router pages, layout, and global styles
├── components/   # Reusable UI components
├── lib/          # Shared utilities
├── server/       # Server-only application services
└── types/        # Shared TypeScript types
public/           # Static assets
```

## Environment variables

Copy `.env.example` to `.env.local` and add credentials only when the corresponding integrations are configured. Never commit `.env.local` or expose server secrets in client-side code.

## Project status

- Neon project `lucy-ai` is provisioned in AWS Singapore; the `lucy` database and Managed Auth are enabled.
- Migrations `0001_initial_schema.sql` and `0002_auth_user_ids.sql` have been applied.
- Email/password sign-up and sign-in routes are implemented; email OTP verification is required.
- First sign-in creates a personal workspace and seeds Lucy plus eight specialist profiles.
- AI chat UI and the authenticated OpenAI streaming endpoint are implemented at `/ask` and `/api/chat`.
- Specialist directory is available at `/agents`; profiles are currently instruction-based and run records are persisted.
- Conversations and message history are persisted in PostgreSQL; chat uses database-owned history rather than trusting client-supplied transcripts.
- User-approved memories can be added and deleted at `/memory` and are included in that user's AI context.
- Projects and tasks can be created, assigned to specialist profiles, and updated at `/projects`.
- Lucy can draft schema-validated specialist plans and create tasks only after the user explicitly approves them.
- Private file uploads, verification, signed downloads, and deletion are integrated with Neon Object Storage at `/files`.
- AI generation remains disabled by default until an OpenAI API key is configured and verified.
- Autonomous specialist write-tool execution, full end-to-end auth verification, and production launch checks remain in progress.


## Project documentation

- [Phase roadmap](docs/ROADMAP.md)
- [Authentication and security](docs/AUTHENTICATION.md)
- [Database architecture](docs/DATABASE.md)
- [AI chat and memory](docs/AI_CHAT.md)
- [Agent and task orchestration](docs/AGENTS.md)
- [CEO orchestration](docs/ORCHESTRATION.md)
- [Private files and storage](docs/FILES.md)
- [Deployment and launch checklist](docs/DEPLOYMENT.md)
