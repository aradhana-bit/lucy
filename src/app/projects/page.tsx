"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, FolderKanban, LoaderCircle, Plus, Sparkles } from "lucide-react";
import Link from "next/link";

type Project = { id: string; name: string; description: string | null; status: string; task_count: number; completed_task_count: number; updated_at: string };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/projects")
      .then(async (response) => { if (!response.ok) throw new Error("Could not load projects."); return response.json() as Promise<{ projects: Project[] }>; })
      .then((data) => { if (active) setProjects(data.projects); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load projects."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create project.");
      setProjects((current) => [data.project, ...current]);
      setName("");
      setDescription("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not create project."); }
    finally { setSaving(false); }
  }

  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
        <Link href="/dashboard" className="flex items-center gap-3 text-sm text-zinc-400 transition hover:text-white"><ArrowLeft size={17} /> Back to workspace</Link>
        <Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200">Ask Lucy <Sparkles size={14} /></Link>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <span className="flex size-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><FolderKanban size={21} /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Your workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Projects that move ideas forward.</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">Create projects, break the work into tasks, and assign specialist agents to help you move faster.</p>
        <form onSubmit={createProject} className="mt-8 grid gap-3 rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end">
          <label className="space-y-2"><span className="text-xs font-medium text-zinc-300">Project name</span><input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Launch Lucy 1.0" className="w-full rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm outline-none focus:border-violet-300/40" /></label>
          <label className="space-y-2"><span className="text-xs font-medium text-zinc-300">Description (optional)</span><input maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What does success look like?" className="w-full rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm outline-none focus:border-violet-300/40" /></label>
          <button disabled={!name.trim() || saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-xs font-semibold text-[#171020] transition hover:bg-violet-200 disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />} Create project</button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{error}</p>}
        <div className="mt-10 flex items-center justify-between"><h2 className="text-sm font-semibold">All projects</h2><span className="text-xs text-zinc-600">{projects.length} total</span></div>
        {loading ? <p className="py-10 text-sm text-zinc-500">Loading projects…</p> : projects.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center"><FolderKanban className="mx-auto text-zinc-600" size={27} /><p className="mt-4 text-sm text-zinc-400">No projects yet.</p><p className="mt-1 text-xs text-zinc-600">Create your first project above.</p></div> : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project) => <Link key={project.id} href={`/projects/${project.id}`} className="group rounded-2xl border border-white/[0.08] bg-[#111116] p-5 transition hover:-translate-y-0.5 hover:border-violet-300/25"><div className="flex items-start justify-between"><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] capitalize text-zinc-400">{project.status.replaceAll("_", " ")}</span><ArrowUpRight size={16} className="text-zinc-600 transition group-hover:text-violet-200" /></div><h3 className="mt-5 text-base font-semibold">{project.name}</h3><p className="mt-2 min-h-10 text-xs leading-5 text-zinc-500">{project.description || "No description added yet."}</p><div className="mt-5 flex items-center justify-between text-[10px] text-zinc-500"><span>{project.completed_task_count}/{project.task_count} tasks completed</span><span>{project.task_count ? Math.round(project.completed_task_count / project.task_count * 100) : 0}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-violet-300" style={{ width: `${project.task_count ? project.completed_task_count / project.task_count * 100 : 0}%` }} /></div></Link>)}</div>}
      </section>
    </main>
  );
}