import Link from "next/link";
import { ArrowRight, Bot, CheckCircle2, CircleAlert, FolderKanban, ListTodo, Sparkles } from "lucide-react";
import { pool } from "@/lib/db";
import { getAppContext } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const context = await getAppContext();
  if (!context) return null;
  const workspaceId = context.workspace.id;
  const [statsResult, projectsResult, tasksResult] = await Promise.all([
    pool.query(
      "SELECT (SELECT COUNT(*) FROM projects WHERE workspace_id = $1 AND status <> 'archived')::int AS projects, (SELECT COUNT(*) FROM tasks WHERE workspace_id = $1 AND status IN ('todo', 'in_progress', 'in_review'))::int AS open_tasks, (SELECT COUNT(*) FROM agents WHERE workspace_id = $1 AND status = 'active')::int AS agents, (SELECT COUNT(*) FROM tasks WHERE workspace_id = $1 AND status = 'completed')::int AS completed_tasks",
      [workspaceId],
    ),
    pool.query("SELECT p.id, p.name, p.description, p.status, p.updated_at, COUNT(t.id)::int AS task_count FROM projects p LEFT JOIN tasks t ON t.project_id = p.id AND t.workspace_id = p.workspace_id WHERE p.workspace_id = $1 AND p.status <> 'archived' GROUP BY p.id ORDER BY p.updated_at DESC LIMIT 4", [workspaceId]),
    pool.query("SELECT t.id, t.title, t.status, t.priority, t.created_at, p.name AS project_name FROM tasks t LEFT JOIN projects p ON p.id = t.project_id WHERE t.workspace_id = $1 ORDER BY t.updated_at DESC LIMIT 5", [workspaceId]),
  ]);
  const stats = statsResult.rows[0];
  const cards = [
    { label: "Active projects", value: stats.projects, note: "Projects in your workspace", icon: FolderKanban },
    { label: "Open tasks", value: stats.open_tasks, note: "Work still in progress", icon: ListTodo },
    { label: "AI team members", value: stats.agents, note: "Specialist roles available", icon: Bot },
    { label: "Completed tasks", value: stats.completed_tasks, note: "Tasks marked complete", icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Your workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Good to see you, {context.user.name.split(" ")[0]}.</h1><p className="mt-2 text-sm text-zinc-500">A clear view of your projects, tasks, and AI team.</p></div>
        <Link href="/projects" className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] transition hover:bg-violet-200">Create a project <ArrowRight size={15} /></Link>
      </section>

      <section className="rounded-3xl border border-violet-300/15 bg-[radial-gradient(ellipse_at_85%_15%,rgba(139,92,246,0.22),transparent_42%),linear-gradient(110deg,#171322,#111018_70%)] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl"><div className="inline-flex items-center gap-2 rounded-full border border-violet-200/15 bg-violet-200/[0.08] px-3 py-1 text-[11px] font-medium text-violet-200"><Sparkles size={13} /> LUCY AI WORKSPACE</div><h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Big ideas deserve a thoughtful team.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">Organize your work today. Lucy&apos;s AI chat and agent execution will become available when an AI model is configured.</p><Link href="/agents" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-200 hover:text-white">Meet your AI team <ArrowRight size={15} /></Link></div>
          <div className="hidden size-28 items-center justify-center rounded-full border border-violet-200/15 bg-violet-200/[0.05] md:flex"><Sparkles size={42} className="text-violet-200" /></div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({label,value,note,icon:Icon}) => <article key={label} className="rounded-2xl border border-white/[0.07] bg-[#101014] p-5"><div className="flex items-center justify-between"><p className="text-xs text-zinc-500">{label}</p><span className="flex size-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><Icon size={17} /></span></div><p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-[11px] text-zinc-600">{note}</p></article>)}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-white/[0.07] bg-[#101014] p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold">Recent projects</h2><p className="mt-1 text-xs text-zinc-600">Your latest workspace activity</p></div><Link href="/projects" className="text-xs text-violet-300 hover:text-violet-200">View all</Link></div>
          <div className="mt-5 space-y-3">
            {projectsResult.rows.length ? projectsResult.rows.map(project => <Link href="/projects" key={project.id} className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-violet-300/20"><span className="min-w-0"><span className="block truncate text-sm font-medium text-zinc-200">{project.name}</span><span className="mt-1 block truncate text-xs text-zinc-600">{project.task_count} tasks · {project.description || "No description yet"}</span></span><span className="shrink-0 rounded-full bg-violet-300/10 px-2.5 py-1 text-[10px] capitalize text-violet-200">{project.status.replace("_"," ")}</span></Link>) : <div className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center"><FolderKanban className="mx-auto text-zinc-600" size={22} /><p className="mt-3 text-sm text-zinc-400">Your first project starts here.</p><Link href="/projects" className="mt-2 inline-block text-xs text-violet-300">Create a project</Link></div>}
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#101014] p-5 sm:p-6">
          <div><h2 className="text-sm font-semibold">Task activity</h2><p className="mt-1 text-xs text-zinc-600">Latest tasks across your workspace</p></div>
          <div className="mt-5 space-y-4">
            {tasksResult.rows.length ? tasksResult.rows.map(task => <div key={task.id} className="flex items-start gap-3"><span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-400"><ListTodo size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm text-zinc-200">{task.title}</p><p className="mt-1 text-[11px] text-zinc-600">{task.project_name || "No project"} · {task.priority} priority</p></div><span className="rounded-full bg-white/[0.05] px-2 py-1 text-[10px] capitalize text-zinc-400">{task.status.replace("_"," ")}</span></div>) : <div className="py-8 text-center"><CircleAlert className="mx-auto text-zinc-600" size={22} /><p className="mt-3 text-sm text-zinc-400">No tasks yet.</p><Link href="/tasks" className="mt-2 inline-block text-xs text-violet-300">Add your first task</Link></div>}
          </div>
          <Link href="/tasks" className="mt-5 inline-flex items-center gap-2 text-xs text-violet-300 hover:text-violet-200">Open task manager <ArrowRight size={14} /></Link>
        </div>
      </section>
    </div>
  );
}
