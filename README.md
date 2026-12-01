# Lucy AI

**The AI Workforce That Builds Your Business.**

Lucy AI is being developed as an AI workforce platform with a central assistant, specialized agents, and a unified workspace for projects and execution.

## Technology

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Lucide React
- ESLint

Database, authentication, and AI provider integrations will be added in their dedicated development phases.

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

The repository currently contains the initial application scaffold. Authentication, persistent storage, AI chat, and agent execution are planned for subsequent development phases.
