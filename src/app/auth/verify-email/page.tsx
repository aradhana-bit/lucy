"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, MailCheck, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function VerifyEmailPage(){
  const router=useRouter();
  const [email,setEmail]=useState("");
  const [otp,setOtp]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{const params=new URLSearchParams(window.location.search);setEmail(params.get("email")||"");},[]);
  async function submit(event:React.FormEvent){
    event.preventDefault();
    setLoading(true);
    setError("");
    try{
      const result=await authClient.emailOtp.verifyEmail({email,otp});
      if(result.error)setError(result.error.message||"That code could not be verified.");
      else{router.replace("/dashboard");router.refresh();}
    }catch(err){setError(err instanceof Error?err.message:"Could not verify your email.");}
    setLoading(false);
  }
  async function resend(){
    setLoading(true);setError("");
    try{const result=await authClient.emailOtp.sendVerificationOtp({email,type:"email-verification"});if(result.error)setError(result.error.message||"Could not send a new code.");else setError("A new verification code has been sent.");}
    catch(err){setError(err instanceof Error?err.message:"Could not send a new code.");}
    setLoading(false);
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white"><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.18),transparent_48%)]"/><div className="relative w-full max-w-md"><Link href="/auth/sign-up" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to sign up</Link><div className="rounded-3xl border border-white/[0.09] bg-[#111116]/95 p-8 text-center shadow-2xl shadow-black/40"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-200"><MailCheck size={23}/></span><h1 className="mt-5 text-2xl font-semibold tracking-tight">Verify your email</h1><p className="mt-2 text-sm leading-6 text-zinc-500">Enter the verification code sent to {email||"your email address"}.</p>{error&&<p role="status" className="mt-5 rounded-xl border border-violet-300/15 bg-violet-300/[0.06] px-3 py-2.5 text-xs text-violet-200">{error}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="Enter verification code" className="h-14 w-full rounded-xl border border-white/10 bg-black/20 text-center text-xl tracking-[0.35em] outline-none focus:border-violet-300/40"/><button disabled={loading||!email} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-semibold text-[#171020] hover:bg-violet-200 disabled:opacity-50">{loading?"Verifying...":"Verify email"}</button></form><button onClick={resend} disabled={loading||!email} className="mt-5 text-xs text-violet-300 hover:text-violet-200 disabled:opacity-50">Resend verification code</button><p className="mt-7 text-xs text-zinc-600">Already verified? <Link href="/auth/sign-in" className="text-violet-300">Sign in</Link></p></div><p className="mt-6 flex items-center justify-center gap-2 text-[10px] text-zinc-700"><Sparkles size={12}/> Lucy AI secure account setup</p></div></main>;
}
