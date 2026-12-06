"use client";

import { useState } from "react";
import { ShieldCheck, UserRound, Save } from "lucide-react";
import { useRouter } from "next/navigation";

export function SettingsForm({user,workspace}:{user:{name:string;email:string};workspace:{id:string;name:string;slug:string}}){
  const router=useRouter();
  const [name,setName]=useState(workspace.name);
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  async function save(event:React.FormEvent){
    event.preventDefault();setSaving(true);setNotice("");setError("");
    const response=await fetch("/api/workspace",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
    const data=await response.json();
    if(!response.ok)setError(data.error||"Could not update workspace.");
    else{setNotice("Workspace name updated.");router.refresh();}
    setSaving(false);
  }
  return <div className="mx-auto max-w-3xl space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Preferences</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings</h1><p className="mt-2 text-sm text-zinc-500">Manage your account and workspace details.</p></div>
    <section className="rounded-2xl border border-white/[0.08] bg-[#101014] p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><UserRound size={19}/></span><div><h2 className="text-sm font-semibold">Profile</h2><p className="mt-1 text-xs text-zinc-500">Your sign-in identity is managed securely by Neon Auth.</p></div></div><dl className="mt-6 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-zinc-500">Display name</dt><dd className="mt-1 text-sm text-zinc-200">{user.name}</dd></div><div><dt className="text-xs text-zinc-500">Email address</dt><dd className="mt-1 text-sm text-zinc-200">{user.email}</dd></div></dl></section>
    <section className="rounded-2xl border border-white/[0.08] bg-[#101014] p-6"><div><h2 className="text-sm font-semibold">Workspace details</h2><p className="mt-1 text-xs text-zinc-500">Give your workspace a name that fits the work you do.</p></div>{error&&<p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2.5 text-xs text-red-200">{error}</p>}{notice&&<p role="status" className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] px-3 py-2.5 text-xs text-emerald-200">{notice}</p>}<form onSubmit={save} className="mt-5 flex flex-col gap-3 sm:flex-row"><input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} className="h-11 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 text-sm outline-none focus:border-violet-300/40"/><button disabled={saving||name.trim()===workspace.name} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] hover:bg-violet-200 disabled:opacity-50"><Save size={15}/>{saving?"Saving...":"Save changes"}</button></form></section>
    <section className="rounded-2xl border border-white/[0.08] bg-[#101014] p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-200"><ShieldCheck size={19}/></span><div><h2 className="text-sm font-semibold">Security</h2><p className="mt-1 text-xs text-zinc-500">Authentication is handled by Neon Managed Auth.</p></div></div><p className="mt-5 text-sm leading-6 text-zinc-400">Your projects, tasks, conversations, and specialist profiles are scoped to your authenticated workspace. Use the sign-out control in the sidebar when you finish.</p></section>
  </div>;
}
