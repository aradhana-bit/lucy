<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:160D25,45:5B3A91,100:160D25&text=LUCY%20AI&fontColor=F5F0FF&fontSize=62&fontAlignY=38&desc=The%20AI%20Workforce%20That%20Builds%20Your%20Business&descAlignY=58&descSize=15&animation=fadeIn"/>

<p><strong>One workspace. A team of AI specialists. A better way to get work done.</strong></p>

<p>
<img src="https://img.shields.io/badge/Status-Active%20Development-8B5CF6?style=for-the-badge" alt="Project status"/>
<img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
<img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
</p>

<p>
<a href="https://github.com/aradhana-bit/lucy">Repository</a> ·
<a href="https://github.com/aradhana-bit">Developer</a> ·
<a href="https://github.com/aradhana-bit/lucy/issues">Report an issue</a>
</p>

</div>

---

## Overview

**Lucy AI** is an AI workforce platform in development. Its goal is to bring a central AI assistant, specialized role-based agents, and project work into one organized workspace.

The current repository contains a Next.js application foundation, a landing page, a dashboard UI prototype, and a documented PostgreSQL schema foundation. Core backend integrations are planned and are not represented as production-ready features.

## Product vision

Lucy is being designed around a central assistant and a team of specialist agents:

| Agent | Intended responsibility |
| --- | --- |
| CEO | Coordinates goals and overall direction |
| Product | Product planning and prioritization |
| Research | Research and analysis |
| Developer | Software development |
| Designer | User experience and visual design |
| Marketing | Marketing strategy and growth |
| Finance | Financial planning and analysis |
| Legal | Legal and risk review |
| QA | Quality checks and testing |

These roles describe the planned product direction. Live autonomous agent execution is not implemented yet.

## Current implementation

| Area | Current state |
| --- | --- |
| Next.js application foundation | Implemented |
| Landing page | Implemented |
| Dashboard UI prototype | Implemented with sample display data |
| Specialist agent presentation | Static UI prototype |
| PostgreSQL schema design | Initial SQL migration prepared |
| Authentication | Planned; not connected |
| Live database connection | Not configured |
| AI chat and model integration | Planned |
| Agent execution and orchestration | Planned |
| Persistent projects and tasks | Planned |

## Technology stack

**Frontend:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, Lucide React.

**Database foundation:** PostgreSQL schema design, Drizzle SQL migration files, Neon planned as the managed PostgreSQL host.

**Developer tools:** npm, ESLint, TypeScript.

## Application architecture

The intended high-level architecture is:

```mermaid
flowchart TD
    U[User] --> W[Lucy Web Application]
    W --> UI[Landing Page and Dashboard]
    W --> A[Application API - Planned]
    A --> AUTH[Authentication - Planned]
    A --> DB[(PostgreSQL - Planned)]
    A --> AI[AI Provider - Planned]
    AI --> AG[Specialist Agents - Planned]
    AG --> TASK[Projects and Tasks - Planned]
    DB --> DATA[Workspace Data]
```

The diagram shows the target architecture. Only the frontend foundation and initial database schema design currently exist; the planned services are not yet connected.

## Project structure

```text
lucy/
├── docs/
│   ├── AUTHENTICATION.md
│   └── DATABASE.md
├── drizzle/
│   └── 0001_initial_schema.sql
├── public/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── lib/
│   │   └── utils.ts
│   ├── server/
│   └── types/
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm
- Git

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

Create a local environment file by copying the example.

**Windows PowerShell**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**
```bash
cp .env.example .env.local
```

The environment file currently contains placeholders for future integrations. No live credentials are required to run the current frontend foundation. Do not commit `.env.local` or share secrets.

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Visit http://localhost:3000.

The dashboard UI prototype is available at http://localhost:3000/dashboard.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Database design

The initial PostgreSQL migration is located at `drizzle/0001_initial_schema.sql`.

The proposed data model covers users and workspace membership, workspaces and roles, specialist agents and agent runs, projects and tasks, conversations and messages, memories and artifacts, and audit logs.

The migration is a schema foundation only. It has not been applied to a live database. Read [Database Architecture](docs/DATABASE.md) before configuring or applying migrations.

## Security and authentication

Authentication is planned around Neon Managed Auth (Better Auth), subject to framework and SDK compatibility checks.

The security design documents workspace membership, role-based authorization, server-side access checks, and secret handling.

Read [Authentication & Security](docs/AUTHENTICATION.md) for the current decision, compatibility notes, and implementation checklist. No live sign-in or sign-up flow is claimed at this stage.

## Roadmap

- [x] Create the Next.js and TypeScript application foundation
- [x] Build the initial landing page
- [x] Create the dashboard UI prototype
- [x] Document the initial PostgreSQL data model
- [x] Prepare the initial SQL migration
- [ ] Configure the managed database
- [ ] Implement authentication and protected routes
- [ ] Build workspace and project persistence
- [ ] Implement conversations and AI chat
- [ ] Integrate specialist agents and task execution
- [ ] Add automated tests and continuous integration
- [ ] Prepare deployment and production documentation

## Screenshots

Screenshots will be added after capturing the current application in a running browser. The repository does not currently contain committed application screenshots.

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Run the available checks.
5. Open a pull request with a clear description.

For larger changes, open an issue first to discuss the approach.

## Project status

Lucy AI is an actively developed personal project. The current focus is establishing a reliable application foundation before connecting authentication, persistent storage, and AI capabilities.

<div align="center">

**Built with curiosity, ambition, and a commitment to thoughtful engineering.**

</div>
