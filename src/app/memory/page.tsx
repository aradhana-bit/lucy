"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Brain, LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";

type Memory = { id: string; content: string; category: string; importance: number; created_at: string };

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("general");
  const [importance, setImportance] = useState(3);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/memories")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load saved memories.");
        return response.json() as Promise<{ memories: Memory[] }>;
      })
      .then((data) => { if (active) setMemories(data.memories); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load memories."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function addMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = content.trim();
    if (!value || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value, category, importance }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save memory.");
      setMemories((current) => [data.memory, ...current]);
      setContent("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save memory.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMemory(id: string) {
    const response = await fetch(`/api/memories/${id}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not delete this memory."); return; }
    setMemories((current) => current.filter((memory) => memory.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
        <Link href="/dashboard" className="flex items-center gap-3 text-sm text-zinc-400 transition hover:text-white"><ArrowLeft size={17} /> Back to workspace</Link>
        <Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200">Ask Lucy <Sparkles size={14} /></Link>
      </header>
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <span className="flex size-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><Brain size={21} /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Lucy memory</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Things Lucy should remember.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">Add preferences, ongoing goals, and useful context. These notes are private to your account and can be deleted whenever you want.</p>
        <form onSubmit={addMemory} className="mt-8 rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-6">
          <label className="block space-y-2"><span className="text-xs font-medium text-zinc-300">Memory</span><textarea required maxLength={1000} rows={3} value={content} onChange={(event) => setContent(event.target.value)} placeholder="For example: I prefer step-by-step explanations when learning new code…" className="w-full resize-y rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-300/40" /></label>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex-1 space-y-2"><span className="text-xs font-medium text-zinc-300">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm text-zinc-300 outline-none"><option value="general">General</option><option value="preferences">Preferences</option><option value="goals">Goals</option><option value="projects">Projects</option><option value="work">Work and study</option></select></label>
            <label className="w-full space-y-2 sm:w-36"><span className="text-xs font-medium text-zinc-300">Importance</span><select value={importance} onChange={(event) => setImportance(Number(event.target.value))} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-3 py-3 text-sm text-zinc-300 outline-none"><option value={1}>Low</option><option value={2}>Normal</option><option value={3}>Medium</option><option value={4}>High</option><option value={5}>Critical</option></select></label>
          </div>
          <div className="mt-4 flex items-center justify-between"><span className="text-[10px] text-zinc-600">{content.length}/1,000 characters</span><button disabled={!content.trim() || saving} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200 disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />} Save memory</button></div>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{error}</p>}
        <div className="mt-10 flex items-center justify-between"><h2 className="text-sm font-semibold">Saved memories</h2><span className="text-xs text-zinc-600">{memories.length} saved</span></div>
        {loading ? <p className="py-10 text-sm text-zinc-500">Loading memories…</p> : memories.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center"><Brain className="mx-auto text-zinc-600" size={25} /><p className="mt-4 text-sm text-zinc-400">Nothing saved yet.</p><p className="mt-1 text-xs text-zinc-600">Add a memory above to give Lucy helpful context.</p></div> : <div className="mt-4 space-y-3">{memories.map((memory) => <article key={memory.id} className="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-[#111116] p-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-violet-300/10 px-2.5 py-1 text-[10px] text-violet-200">{memory.category}</span><span className="text-[10px] text-zinc-600">Importance {memory.importance}/5</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-200">{memory.content}</p><p className="mt-2 text-[10px] text-zinc-600">Saved {new Date(memory.created_at).toLocaleDateString()}</p></div><button onClick={() => deleteMemory(memory.id)} aria-label="Delete memory" className="rounded-lg p-2 text-zinc-600 transition hover:bg-red-400/10 hover:text-red-300"><Trash2 size={15} /></button></article>)}</div>}
      </section>
    </main>
  );
}