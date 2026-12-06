"use client";

import { useEffect, useState } from "react";
import { FolderKanban, Plus, Search, X } from "lucide-react";

type Project = { id: string; name: string; description: string | null; status: string; task_count: number; created_at: string };

export default function ProjectsPage() {
  const [projects,setProjects] = useState<Project[]>([]);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [search,setSearch] = useState("");
  const [statusFilter,setStatusFilter] = useState("all");
  const [showForm,setShowForm] = useState(false);
  const [name,setName] = useState("");
  const [description,setDescription] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/projects").then(async response => ({ ok: response.ok, data: await response.json() })).then(({ok,data}) => {
      if (!active) return;
      if (!ok) setError(data.error || "Could not load projects.");
      else setProjects(data.projects || []);
      setLoading(false);
    }).catch(() => { if (active) { setError("Could not load projects."); setLoading(false); } });
    return () => { active = false; };
  }, []);

  async function createProject(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const response = await fetch("/api/projects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,description})});
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not create project.");
    else { setProjects(current => [data.project,...current]); setName(""); setDescription(""); setShowForm(false); }
    setSaving(false);
  }

  async function updateStatus(id:string,status:string) {
    const response = await fetch("/api/projects/"+id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});
    const data = await response.json();
    if (response.ok) setProjects(current => current.map(project => project.id === id ? {...project,...data.project} : project));
    else setError(data.error || "Could not update project.");
  }

  const filtered = projects.filter(project => (statusFilter==="all"||project.status===statusFilter)&&(project.name+" "+(project.description || "")).toLowerCase().includes(search.toLowerCase()));

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Projects</h1><p className="mt-2 text-sm text-zinc-500">Keep goals, plans, and deliverables in one place.</p></div><button onClick={()=>setShowForm(true)} className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] hover:bg-violet-200"><Plus size={16}/> New project</button></div>
    {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-[1fr_190px]"><label className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#101014] px-4"><Search size={17} className="text-zinc-500"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..." className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"/></label><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} aria-label="Filter projects by status" className="rounded-xl border border-white/[0.08] bg-[#101014] px-3 text-sm text-zinc-300"><option value="all">All statuses</option><option value="planning">Planning</option><option value="active">Active</option><option value="on_hold">On hold</option><option value="completed">Completed</option><option value="archived">Archived</option></select></div><p className="text-[11px] text-zinc-600">Showing {filtered.length} of {projects.length} projects</p>
    {showForm && <form onSubmit={createProject} className="rounded-2xl border border-violet-300/20 bg-[#111016] p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Create a project</h2><button type="button" onClick={()=>setShowForm(false)} aria-label="Close form" className="text-zinc-500 hover:text-white"><X size={18}/></button></div><div className="grid gap-3"><input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="Project name" className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-violet-300/40"/><textarea maxLength={1000} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What is this project about?" rows={3} className="resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-violet-300/40"/><button disabled={saving} className="w-fit rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] disabled:opacity-50">{saving?"Creating...":"Create project"}</button></div></form>}
    {loading ? <p className="py-12 text-center text-sm text-zinc-500">Loading projects...</p> : filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(project=><article key={project.id} className="rounded-2xl border border-white/[0.08] bg-[#101014] p-5"><div className="flex items-start justify-between"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><FolderKanban size={19}/></span><select value={project.status} onChange={e=>updateStatus(project.id,e.target.value)} className="rounded-lg border border-white/10 bg-[#17171d] px-2 py-1.5 text-[11px] capitalize text-zinc-300 outline-none"><option value="planning">Planning</option><option value="active">Active</option><option value="on_hold">On hold</option><option value="completed">Completed</option><option value="archived">Archived</option></select></div><h2 className="mt-5 text-base font-semibold">{project.name}</h2><p className="mt-2 min-h-10 text-sm leading-5 text-zinc-500">{project.description || "No description added."}</p><div className="mt-5 border-t border-white/[0.07] pt-4 text-xs text-zinc-600">{project.task_count} tasks · Created {new Date(project.created_at).toLocaleDateString()}</div></article>)}</div> : <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><FolderKanban className="mx-auto text-zinc-600" size={28}/><h2 className="mt-4 text-base font-medium">No projects found</h2><p className="mt-2 text-sm text-zinc-500">Create a project to give your work a home.</p></div>}
  </div>;
}
