# Lucy AI

**The AI Workforce That Builds Your Business.**

Lucy AI is being developed as an AI workforce platform with a central assistant, specialized agents, and a unified workspace for projects and execution.

## Technology

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Lucide React
- Vercel AI SDK with the OpenAI provider
- ESLint

PostgreSQL architecture and a streaming AI chat foundation are in place. Authentication, database connectivity, chat persistence, and specialist-agent execution remain gated or in progress.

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

- Workspace dashboard and initial PostgreSQL schema are committed on the development phase branch.
- AI chat UI and a guarded OpenAI streaming route are implemented at `/ask` and `/api/chat`.
- Nine instruction profiles (Lucy plus eight specialists) and a specialist directory are implemented at `/agents`.
- The AI endpoint stays disabled by default until authentication and server-side session enforcement are complete.
- Neon Managed Auth requires a confirmed project configuration and a Next.js/SDK compatibility decision.
- Database migration execution, durable chat history, agent tools, and deployment verification are not yet complete.
