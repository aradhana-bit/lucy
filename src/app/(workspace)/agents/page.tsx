"use client";

import { useEffect, useState } from "react";
import { Bot, Plus, Sparkles, X } from "lucide-react";

type Agent={id:string;name:string;slug:string;specialty:string;description:string|null;status:string;instructions:string|null};

export default function AgentsPage(){
  const [agents,setAgents]=useState<Agent[]>([]);
  const [loading,setLoading]=useState(true);
  const [showForm,setShowForm]=useState(false);
  const [name,setName]=useState("");
  const [specialty,setSpecialty]=useState("");
  const [description,setDescription]=useState("");
  const [instructions,setInstructions]=useState("");
  const [error,setError]=useState("");
  const [saving,setSaving]=useState(false);
  async function load(){setLoading(true);const response=await fetch("/api/agents");const data=await response.json();if(response.ok)setAgents(data.agents||[]);else setError(data.error||"Could not load agents.");setLoading(false);}
  useEffect(()=>{load();},[]);
  async function createAgent(event:React.FormEvent){event.preventDefault();setSaving(true);const response=await fetch("/api/agents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,specialty,description,instructions})});const data=await response.json();if(response.ok){setAgents(current=>[data.agent,...current]);setName("");setSpecialty("");setDescription("");setInstructions("");setShowForm(false);}else setError(data.error||"Could not create agent.");setSaving(false);}
  async function setStatus(id:string,status:string){const response=await fetch("/api/agents/"+id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});const data=await response.json();if(response.ok)setAgents(current=>current.map(agent=>agent.id===id?{...agent,...data.agent}:agent));else setError(data.error||"Could not update agent.");}
  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Specialist roles</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Your AI team</h1><p className="mt-2 text-sm text-zinc-500">Organize specialist roles and define how each one should work.</p></div><button onClick={()=>setShowForm(true)} className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] hover:bg-violet-200"><Plus size={16}/> Add specialist</button></div>
    <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[0.045] p-4 text-sm leading-6 text-zinc-400"><Sparkles className="mr-2 inline text-violet-200" size={16}/> Agent profiles and instructions are saved in your workspace. Live AI execution will activate after a model provider is configured.</div>
    {error&&<p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">{error}</p>}
    {showForm&&<form onSubmit={createAgent} className="rounded-2xl border border-violet-300/20 bg-[#111016] p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Create specialist</h2><button type="button" onClick={()=>setShowForm(false)} aria-label="Close form" className="text-zinc-500"><X size={18}/></button></div><div className="grid gap-3 sm:grid-cols-2"><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Agent name" className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"/><input required value={specialty} onChange={e=>setSpecialty(e.target.value)} placeholder="Specialty" className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"/><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" rows={2} className="sm:col-span-2 resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"/><textarea value={instructions} onChange={e=>setInstructions(e.target.value)} placeholder="Instructions for this specialist" rows={3} className="sm:col-span-2 resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"/><button disabled={saving} className="w-fit rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] disabled:opacity-50">{saving?"Saving...":"Save specialist"}</button></div></form>}
    {loading?<p className="py-12 text-center text-sm text-zinc-500">Loading your team...</p>:<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{agents.map(agent=><article key={agent.id} className="rounded-2xl border border-white/[0.08] bg-[#101014] p-5"><div className="flex items-start justify-between"><span className="flex size-11 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><Bot size={21}/></span><select value={agent.status} onChange={e=>setStatus(agent.id,e.target.value)} className="rounded-lg border border-white/10 bg-[#17171d] px-2 py-1.5 text-[11px] capitalize text-zinc-300 outline-none"><option value="active">Active</option><option value="paused">Paused</option><option value="archived">Archived</option></select></div><h2 className="mt-5 text-base font-semibold">{agent.name}</h2><p className="mt-1 text-xs font-medium text-violet-200">{agent.specialty}</p><p className="mt-3 min-h-10 text-sm leading-6 text-zinc-500">{agent.description||"No description yet."}</p><div className="mt-4 border-t border-white/[0.07] pt-4 text-[11px] text-zinc-600">{agent.instructions?"Custom instructions saved":"No custom instructions"}</div></article>)}</div>}
  </div>;
}
