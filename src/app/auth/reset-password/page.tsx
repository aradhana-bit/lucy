"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function ResetPasswordPage(){
  const router=useRouter();
  const [token,setToken]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{setToken(new URLSearchParams(window.location.search).get("token")||"");},[]);
  async function submit(event:React.FormEvent){
    event.preventDefault();
    if(password!==confirm){setError("Passwords do not match.");return;}
    setLoading(true);setError("");
    try{
      const result=await authClient.resetPassword({newPassword:password,token});
      if(result.error)setError(result.error.message||"Could not reset your password.");
      else router.replace("/auth/sign-in?reset=success");
    }catch(err){setError(err instanceof Error?err.message:"Could not reset your password.");}
    setLoading(false);
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white"><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.18),transparent_48%)]"/><div className="relative w-full max-w-md"><Link href="/auth/sign-in" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to sign in</Link><div className="rounded-3xl border border-white/[0.09] bg-[#111116]/95 p-8 shadow-2xl shadow-black/40"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-200"><Sparkles size={23}/></span><h1 className="mt-5 text-center text-2xl font-semibold">Choose a new password</h1><p className="mt-2 text-center text-sm text-zinc-500">Use at least 8 characters.</p>{error&&<p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2.5 text-xs text-red-200">{error}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><label className="block"><span className="mb-2 block text-xs text-zinc-400">New password</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><LockKeyhole size={16} className="text-zinc-600"/><input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full bg-transparent text-sm outline-none"/></span></label><label className="block"><span className="mb-2 block text-xs text-zinc-400">Confirm password</span><input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-sm outline-none"/></label><button disabled={loading||!token} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-semibold text-[#171020] hover:bg-violet-200 disabled:opacity-50">{loading?"Updating...":"Update password"}</button></form>{!token&&<p className="mt-5 text-center text-xs text-amber-200">Reset token is missing. Request a new password reset email.</p>}</div></div></main>;
}
