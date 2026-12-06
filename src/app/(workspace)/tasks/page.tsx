"use client";

import { useEffect, useState } from "react";
import { CheckSquare, Plus, Search, Trash2, X } from "lucide-react";

type Project = {id:string;name:string};
type Task = {id:string;title:string;description:string|null;status:string;priority:string;project_id:string|null;project_name:string|null;created_at:string};

export default function TasksPage() {
  const [tasks,setTasks] = useState<Task[]>([]);
  const [projects,setProjects] = useState<Project[]>([]);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [showForm,setShowForm] = useState(false);
  const [title,setTitle] = useState("");
  const [description,setDescription] = useState("");
  const [projectId,setProjectId] = useState("");
  const [priority,setPriority] = useState("medium");
  const [search,setSearch] = useState("");
  const [statusFilter,setStatusFilter] = useState("all");
  const [priorityFilter,setPriorityFilter] = useState("all");

  useEffect(()=>{
    let active=true;
    Promise.all([fetch("/api/tasks"),fetch("/api/projects")]).then(async responses=>{
      const [taskData,projectData]=await Promise.all([responses[0].json(),responses[1].json()]);
      return {taskOk:responses[0].ok,projectOk:responses[1].ok,taskData,projectData};
    }).then(({taskOk,projectOk,taskData,projectData})=>{
      if(!active)return;
      if(!taskOk)setError(taskData.error||"Could not load tasks.");
      else setTasks(taskData.tasks||[]);
      if(projectOk)setProjects(projectData.projects||[]);
      setLoading(false);
    }).catch(()=>{if(active){setError("Could not load workspace data.");setLoading(false);}});
    return ()=>{active=false;};
  },[]);

  async function createTask(event:React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const response=await fetch("/api/tasks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description,projectId:projectId||null,priority})});
    const data=await response.json();
    if(!response.ok) setError(data.error||"Could not create task.");
    else {setTasks(current=>[data.task,...current]);setTitle("");setDescription("");setProjectId("");setPriority("medium");setShowForm(false);}
    setSaving(false);
  }

  async function updateTask(id:string,field:"status"|"priority",value:string) {
    const response=await fetch("/api/tasks/"+id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({[field]:value})});
    const data=await response.json();
    if(response.ok) setTasks(current=>current.map(task=>task.id===id?{...task,...data.task}:task));
    else setError(data.error||"Could not update task.");
  }

  async function deleteTask(id:string) {
    if(!window.confirm("Delete this task?")) return;
    const response=await fetch("/api/tasks/"+id,{method:"DELETE"});
    const data=await response.json();
    if(response.ok) setTasks(current=>current.filter(task=>task.id!==id));
    else setError(data.error||"Could not delete task.");
  }

  const statuses=["backlog","todo","in_progress","in_review","completed","cancelled"];
  const filteredTasks=tasks.filter(task=>(statusFilter==="all"||task.status===statusFilter)&&(priorityFilter==="all"||task.priority===priorityFilter)&&(task.title+" "+(task.description||"")+" "+(task.project_name||"")).toLowerCase().includes(search.toLowerCase()));
  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Execution</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Tasks</h1><p className="mt-2 text-sm text-zinc-500">Turn plans into clear, trackable next steps.</p></div><button onClick={()=>setShowForm(true)} className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] hover:bg-violet-200"><Plus size={16}/> New task</button></div>
    {error&&<p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-[1fr_180px_160px]"><label className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#101014] px-4"><Search size={16} className="text-zinc-500"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks, projects, descriptions..." className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"/></label><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} aria-label="Filter by status" className="rounded-xl border border-white/[0.08] bg-[#101014] px-3 text-sm text-zinc-300"><option value="all">All statuses</option>{statuses.map(status=><option key={status} value={status}>{status.replace("_"," ")}</option>)}</select><select value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)} aria-label="Filter by priority" className="rounded-xl border border-white/[0.08] bg-[#101014] px-3 text-sm text-zinc-300"><option value="all">All priorities</option><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option><option value="urgent">Urgent priority</option></select></div>
    <p className="text-[11px] text-zinc-600">Showing {filteredTasks.length} of {tasks.length} tasks</p>
    {showForm&&<form onSubmit={createTask} className="rounded-2xl border border-violet-300/20 bg-[#111016] p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Create a task</h2><button type="button" onClick={()=>setShowForm(false)} aria-label="Close form" className="text-zinc-500"><X size={18}/></button></div><div className="grid gap-3 sm:grid-cols-2"><input required maxLength={180} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Task title" className="sm:col-span-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-violet-300/40"/><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description (optional)" rows={2} className="sm:col-span-2 resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-violet-300/40"/><select value={projectId} onChange={e=>setProjectId(e.target.value)} className="rounded-xl border border-white/10 bg-[#17171d] px-3 py-3 text-sm text-zinc-300"><option value="">No project</option>{projects.map(project=><option key={project.id} value={project.id}>{project.name}</option>)}</select><select value={priority} onChange={e=>setPriority(e.target.value)} className="rounded-xl border border-white/10 bg-[#17171d] px-3 py-3 text-sm text-zinc-300"><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option><option value="urgent">Urgent priority</option></select><button disabled={saving} className="w-fit rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] disabled:opacity-50">{saving?"Saving...":"Add task"}</button></div></form>}
    {loading?<p className="py-12 text-center text-sm text-zinc-500">Loading tasks...</p>:filteredTasks.length?<div className="space-y-3">{filteredTasks.map(task=><article key={task.id} className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#101014] p-4 sm:flex-row sm:items-center"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><CheckSquare size={17}/></span><div className="min-w-0 flex-1"><h2 className="text-sm font-medium text-zinc-100">{task.title}</h2><p className="mt-1 truncate text-xs text-zinc-500">{task.project_name||"No project"}{task.description?" · "+task.description:""}</p></div><select aria-label="Task priority" value={task.priority} onChange={e=>updateTask(task.id,"priority",e.target.value)} className="rounded-lg border border-white/10 bg-[#17171d] px-2.5 py-2 text-xs capitalize text-zinc-300 outline-none"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select><select value={task.status} onChange={e=>updateTask(task.id,"status",e.target.value)} className="rounded-lg border border-white/10 bg-[#17171d] px-3 py-2 text-xs capitalize text-zinc-300 outline-none">{statuses.map(status=><option key={status} value={status}>{status.replace("_"," ")}</option>)}</select><button onClick={()=>deleteTask(task.id)} aria-label="Delete task" className="rounded-lg p-2 text-zinc-600 hover:bg-red-400/10 hover:text-red-200"><Trash2 size={15}/></button></article>)}</div>:<div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><CheckSquare className="mx-auto text-zinc-600" size={28}/><h2 className="mt-4 text-base font-medium">{tasks.length?"No tasks match these filters":"Nothing on your task list"}</h2><p className="mt-2 text-sm text-zinc-500">{tasks.length?"Try changing your search or filters.":"Add your first task and start making progress."}</p></div>}
  </div>;
}
