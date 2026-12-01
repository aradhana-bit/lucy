"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Clock3, MessageSquare, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";

type Conversation = { id: string; title: string | null; status: string; created_at: string; updated_at: string; preview: string | null };

export default function HistoryPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/conversations")
      .then(async (response) => { if (!response.ok) throw new Error("Could not load conversation history."); return response.json() as Promise<{ conversations: Conversation[] }>; })
      .then((data) => { if (active) setConversations(data.conversations); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load history."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function removeConversation(id: string) {
    const response = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not delete conversation."); return; }
    setConversations((current) => current.filter((item) => item.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8"><Link href="/dashboard" className="flex items-center gap-3 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={17} /> Back to workspace</Link><Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] hover:bg-violet-200">New chat <Sparkles size={14} /></Link></header>
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <span className="flex size-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><Clock3 size={21} /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Your conversations</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Pick up where you left off.</h1>
        <p className="mt-3 text-sm text-zinc-500">Your saved conversations are private to your account.</p>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{error}</p>}
        {loading ? <p className="py-12 text-sm text-zinc-500">Loading conversations…</p> : conversations.length === 0 ? <div className="mt-8 rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center"><MessageSquare className="mx-auto text-zinc-600" size={26} /><p className="mt-4 text-sm text-zinc-400">No conversations yet.</p><p className="mt-1 text-xs text-zinc-600">Start a chat with Lucy to create your first one.</p></div> : <div className="mt-8 space-y-3">{conversations.map((item) => <article key={item.id} className="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-[#111116] p-4"><Link href={`/ask?conversationId=${item.id}`} className="min-w-0 flex-1"><h2 className="truncate text-sm font-medium text-zinc-100">{item.title || "New conversation"}</h2><p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">{item.preview || "No messages yet."}</p><p className="mt-3 text-[10px] text-zinc-600">Updated {new Date(item.updated_at).toLocaleString()}</p></Link><button onClick={() => removeConversation(item.id)} aria-label="Delete conversation" className="rounded-lg p-2 text-zinc-600 transition hover:bg-red-400/10 hover:text-red-300"><Trash2 size={15} /></button></article>)}</div>}
      </section>
    </main>
  );
}