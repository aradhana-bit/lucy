"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ClipboardList, LoaderCircle, Plus, Sparkles, WandSparkles } from "lucide-react";
import Link from "next/link";

type Project = { id: string; name: string; description: string | null; status: string };
type Task = { id: string; title: string; description: string | null; status: string; priority: string; assigned_agent: string | null; assigned_agent_slug: string | null };
type Plan = { title: string; summary: string; estimatedEffort: string; tasks: { title: string; description: string; agentId: string; priority: string }[] };
const statuses = ["backlog", "todo", "in_progress", "in_review", "completed", "cancelled"];

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignedAgent, setAssignedAgent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPlanner, setShowPlanner] = useState(false);
  const [idea, setIdea] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [planning, setPlanning] = useState(false);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetch(`/api/projects/${id}`).then(async (response) => { if (!response.ok) throw new Error("Project not found."); return response.json() as Promise<{ project: Project }>; }), fetch(`/api/projects/${id}/tasks`).then(async (response) => { if (!response.ok) throw new Error("Could not load tasks."); return response.json() as Promise<{ tasks: Task[] }>; })])
      .then(([projectData, taskData]) => { if (active) { setProject(projectData.project); setTasks(taskData.tasks); } })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load project."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${id}/tasks`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description, priority, assignedAgent: assignedAgent || undefined }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create task.");
      setTasks((current) => [data.task, ...current]);
      setTitle(""); setDescription(""); setPriority("medium"); setAssignedAgent("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not create task."); }
    finally { setSaving(false); }
  }

  async function generatePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!idea.trim() || planning) return;
    setPlanning(true); setError("");
    try {
      const response = await fetch("/api/orchestrate/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: id, idea }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Lucy could not create a plan.");
      setPlan(data.plan as Plan);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Lucy could not create a plan."); }
    finally { setPlanning(false); }
  }

  async function approvePlan() {
    if (!plan || approving) return;
    setApproving(true); setError("");
    try {
      const response = await fetch("/api/orchestrate/approve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: id, tasks: plan.tasks }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create approved tasks.");
      const refreshed = await fetch(`/api/projects/${id}/tasks`);
      const taskData = await refreshed.json() as { tasks: Task[] };
      setTasks(taskData.tasks); setPlan(null); setIdea(""); setShowPlanner(false);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not create approved tasks."); }
    finally { setApproving(false); }
  }
  async function updateTask(id: string, status: string) {
    const response = await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Could not update task."); return; }
    setTasks((current) => current.map((task) => task.id === id ? { ...task, ...data.task } : task));
  }

  async function updateProjectStatus(status: string) {
    const response = await fetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Could not update project."); return; }
    setProject(data.project);
  }

  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8"><Link href="/projects" className="flex items-center gap-3 text-sm text-zinc-400 transition hover:text-white"><ArrowLeft size={17} /> All projects</Link><Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200">Ask Lucy <Sparkles size={14} /></Link></header>
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        {loading ? <p className="py-12 text-sm text-zinc-500">Loading project…</p> : !project ? <p className="py-12 text-sm text-red-300">{error || "Project not found."}</p> : <>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Project workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">{project.name}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">{project.description || "Add tasks and assign Lucy's specialists to get started."}</p></div><select value={project.status} onChange={(event) => updateProjectStatus(event.target.value)} className="w-fit rounded-xl border border-white/10 bg-[#141419] px-3 py-2.5 text-xs capitalize text-zinc-300 outline-none">{["planning", "active", "on_hold", "completed", "archived"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></div>
          <div className="mt-8 rounded-2xl border border-violet-300/15 bg-violet-300/[0.04] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="flex items-center gap-2 text-sm font-semibold"><WandSparkles size={16} className="text-violet-200" /> Let Lucy plan the work</div><p className="mt-1 text-xs text-zinc-500">Lucy can draft specialist tasks for your review. Nothing is created until you approve the plan.</p></div><button onClick={() => { setShowPlanner((value) => !value); setPlan(null); }} className="rounded-lg border border-violet-300/20 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-300/10">{showPlanner ? "Close planner" : "Plan with Lucy"}</button></div>
            {showPlanner && <div className="mt-5 space-y-4">
              <form onSubmit={generatePlan} className="space-y-3"><textarea required minLength={10} maxLength={6000} rows={3} value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="Describe the outcome you want. Lucy will break it into tasks and assign specialists…" className="w-full resize-y rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm leading-6 outline-none focus:border-violet-300/40" /><div className="flex justify-end"><button disabled={planning || idea.trim().length < 10} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] disabled:opacity-50">{planning ? <LoaderCircle size={14} className="animate-spin" /> : <WandSparkles size={14} />} Generate draft plan</button></div></form>
              {plan && <div className="rounded-xl border border-white/[0.08] bg-[#09090c] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{plan.title}</h3><span className="text-[10px] text-zinc-500">Estimated effort: {plan.estimatedEffort}</span></div><p className="mt-2 text-xs leading-5 text-zinc-400">{plan.summary}</p><div className="mt-4 space-y-2">{plan.tasks.map((task, index) => <div key={`${task.agentId}-${index}`} className="rounded-lg border border-white/[0.06] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-medium">{index + 1}. {task.title}</p><span className="text-[10px] capitalize text-violet-200">{task.agentId} · {task.priority}</span></div><p className="mt-1 text-[11px] leading-5 text-zinc-500">{task.description}</p></div>)}</div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-zinc-600">Review the tasks before approving.</span><button onClick={approvePlan} disabled={approving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-4 py-2.5 text-xs font-semibold text-[#07170f] disabled:opacity-50">{approving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />} Approve and create {plan.tasks.length} tasks</button></div></div>}
            </div>}
          </div>
          <form onSubmit={addTask} className="mt-9 rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-6"><div className="flex items-center gap-2"><ClipboardList size={17} className="text-violet-200" /><h2 className="text-sm font-semibold">Add a task</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task title" className="rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm outline-none focus:border-violet-300/40" /><input maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description (optional)" className="rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm outline-none focus:border-violet-300/40" /><select value={priority} onChange={(event) => setPriority(event.target.value)} className="rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm text-zinc-300 outline-none"><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option><option value="urgent">Urgent</option></select><select value={assignedAgent} onChange={(event) => setAssignedAgent(event.target.value)} className="rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm text-zinc-300 outline-none"><option value="">Unassigned</option><option value="lucy">Lucy</option><option value="product">Product</option><option value="research">Research</option><option value="developer">Developer</option><option value="designer">Designer</option><option value="marketing">Marketing</option><option value="finance">Finance</option><option value="legal">Legal</option><option value="qa">QA</option></select></div><div className="mt-4 flex justify-end"><button disabled={!title.trim() || saving} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200 disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />} Add task</button></div></form>
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{error}</p>}
          <div className="mt-10 flex items-center justify-between"><h2 className="text-sm font-semibold">Tasks</h2><span className="text-xs text-zinc-600">{tasks.length} total</span></div>
          {tasks.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center"><ClipboardList className="mx-auto text-zinc-600" size={26} /><p className="mt-4 text-sm text-zinc-400">No tasks in this project yet.</p><p className="mt-1 text-xs text-zinc-600">Create your first task above.</p></div> : <div className="mt-4 space-y-3">{tasks.map((task) => <article key={task.id} className="flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-[#111116] p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-violet-300/10 px-2.5 py-1 text-[10px] capitalize text-violet-200">{task.priority}</span>{task.assigned_agent && <span className="text-[10px] text-zinc-500">{task.assigned_agent}</span>}</div><h3 className="mt-2 text-sm font-medium">{task.title}</h3>{task.description && <p className="mt-1 text-xs leading-5 text-zinc-500">{task.description}</p>}</div><select aria-label={`Update status for ${task.title}`} value={task.status} onChange={(event) => updateTask(task.id, event.target.value)} className="w-fit rounded-lg border border-white/10 bg-[#09090c] px-3 py-2 text-xs capitalize text-zinc-300 outline-none">{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></article>)}</div>}
        </>}
      </section>
    </main>
  );
}