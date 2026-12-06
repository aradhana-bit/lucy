"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({error,reset}:{error:Error & {digest?:string};reset:()=>void}){
  useEffect(()=>{console.error(error);},[error]);
  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 text-white"><div className="max-w-md text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-300/10 text-amber-200"><AlertTriangle size={22}/></span><h1 className="mt-5 text-2xl font-semibold">Something went wrong</h1><p className="mt-3 text-sm leading-6 text-zinc-500">Lucy could not load this page. Your saved workspace data has not been intentionally changed.</p><button onClick={()=>reset()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] hover:bg-violet-200"><RefreshCw size={15}/> Try again</button></div></main>;
}
