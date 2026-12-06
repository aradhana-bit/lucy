"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Mail, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage(){
  const [email,setEmail]=useState("");
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  async function submit(event:React.FormEvent){
    event.preventDefault();setLoading(true);setError("");setMessage("");
    try{
      const result=await authClient.forgetPassword({email,redirectTo:"/auth/reset-password"});
      if(result.error)setError(result.error.message||"Could not start password reset.");
      else setMessage("If an account exists for this address, password reset instructions have been sent.");
    }catch(err){setError(err instanceof Error?err.message:"Could not start password reset.");}
    setLoading(false);
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white"><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.18),transparent_48%)]"/><div className="relative w-full max-w-md"><Link href="/auth/sign-in" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to sign in</Link><div className="rounded-3xl border border-white/[0.09] bg-[#111116]/95 p-8 shadow-2xl shadow-black/40"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-200"><Sparkles size={23}/></span><h1 className="mt-5 text-center text-2xl font-semibold">Reset your password</h1><p className="mt-2 text-center text-sm leading-6 text-zinc-500">Enter the email address connected to your Lucy account.</p>{error&&<p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2.5 text-xs text-red-200">{error}</p>}{message&&<p role="status" className="mt-5 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] px-3 py-2.5 text-xs text-emerald-200">{message}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><label className="block"><span className="mb-2 block text-xs text-zinc-400">Email address</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><Mail size={16} className="text-zinc-600"/><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="h-12 w-full bg-transparent text-sm outline-none"/></span></label><button disabled={loading} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-semibold text-[#171020] hover:bg-violet-200 disabled:opacity-50">{loading?"Sending...":"Send reset instructions"}</button></form></div></div></main>;
}
