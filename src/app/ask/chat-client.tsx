"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowLeft, ArrowUp, Bot, Plus, Sparkles, Square, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const suggestions = [
  "Help me plan a new product from scratch",
  "Research an idea and find its biggest risks",
  "Turn my goals into a clear weekly action plan",
  "Review my project and suggest improvements",
];

export function AskLucyClient({ initialAgentId, initialConversationId }: { initialAgentId: string; initialConversationId: string | null }) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [agentId, setAgentId] = useState(initialAgentId);
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId);
  const [requestError, setRequestError] = useState("");
  const { messages, sendMessage, status, error, stop, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (!initialConversationId) return;
    let active = true;
    fetch(`/api/conversations/${initialConversationId}`)
      .then(async (response) => { if (!response.ok) throw new Error("Could not restore this conversation."); return response.json() as Promise<{ messages: UIMessage[] }>; })
      .then((data) => { if (active) setMessages(data.messages); })
      .catch((reason: unknown) => { if (active) setRequestError(reason instanceof Error ? reason.message : "Could not restore conversation."); });
    return () => { active = false; };
  }, [initialConversationId, setMessages]);


  async function sendCurrentMessage() {
    const text = input.trim();
    if (!text || busy) return;
    setRequestError("");
    try {
      let activeConversationId = conversationId;
      if (!activeConversationId) {
        const response = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: text.slice(0, 80) }),
        });
        if (!response.ok) throw new Error("Could not create a conversation. Please sign in again and retry.");
        const data = await response.json() as { conversationId: string };
        activeConversationId = data.conversationId;
        setConversationId(activeConversationId);
      }
      sendMessage({ text }, { body: { agentId, conversationId: activeConversationId } });
      setInput("");
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Could not send your message.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendCurrentMessage();
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" aria-label="Back to workspace" className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"><ArrowLeft size={18} /></Link>
          <span className="flex size-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Sparkles size={18} /></span>
          <div><p className="text-sm font-semibold">Ask Lucy</p><p className="text-[11px] text-zinc-500">Your AI companion and workforce coordinator</p></div>
        </div>
        <div className="flex items-center gap-2"><select aria-label="Choose an AI specialist" value={agentId} onChange={(event) => setAgentId(event.target.value)} className="max-w-36 rounded-lg border border-white/10 bg-[#141419] px-2 py-2 text-xs text-zinc-300 outline-none focus:border-violet-300/40 sm:max-w-none"><option value="lucy">Lucy · Coordinator</option><option value="product">Product</option><option value="research">Research</option><option value="developer">Developer</option><option value="designer">Designer</option><option value="marketing">Marketing</option><option value="finance">Finance</option><option value="legal">Legal</option><option value="qa">QA</option></select><button onClick={() => { setMessages([]); setConversationId(null); setRequestError(""); router.replace("/ask"); }} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"><Plus size={14} /> New chat</button></div>
      </header>

      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 sm:px-8">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-300/10 text-violet-200 shadow-[0_0_80px_rgba(139,92,246,0.12)]"><WandSparkles size={30} /></div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Lucy AI</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">What are we building today?</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-500">Think out loud, ask a question, or bring a big idea. Lucy will help you find the next clear step.</p>
            <div className="mt-9 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
              {suggestions.map((suggestion) => <button key={suggestion} onClick={() => setInput(suggestion)} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left text-sm text-zinc-300 transition hover:border-violet-300/30 hover:bg-violet-300/[0.06]">{suggestion}</button>)}
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-7 py-8">
            {messages.map((message) => (
              <div key={message.id} className={message.role === "user" ? "ml-auto flex max-w-[88%] justify-end" : "flex max-w-[92%] gap-3"}>
                {message.role !== "user" && <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Bot size={16} /></span>}
                <div className={message.role === "user" ? "rounded-2xl rounded-br-md bg-violet-400/15 px-4 py-3 text-sm leading-7 text-violet-50" : "min-w-0 pt-1 text-sm leading-7 text-zinc-200"}>
                  {message.parts.map((part, index) => part.type === "text" ? <p key={index} className="whitespace-pre-wrap">{part.text}</p> : null)}
                </div>
              </div>
            ))}
            {busy && <div className="flex items-center gap-3 text-xs text-zinc-500"><span className="flex size-8 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Sparkles size={15} /></span>Lucy is thinking…</div>}
            {(requestError || error) && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{requestError || error?.message || "Something went wrong. Please try again."}</p>}
          </div>
        )}

        <div className="sticky bottom-0 bg-gradient-to-t from-[#09090c] via-[#09090c] to-transparent pb-6 pt-5">
          <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-[#141419] p-3 shadow-2xl shadow-black/30 focus-within:border-violet-300/30">
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendCurrentMessage(); } }} placeholder="Message Lucy…" rows={2} maxLength={12000} className="max-h-40 min-h-14 w-full resize-y bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-zinc-600" />
            <div className="flex items-center justify-between px-1 pt-2">
              <span className="text-[10px] text-zinc-600">Enter to send · Shift + Enter for a new line</span>
              {busy ? <button type="button" onClick={stop} aria-label="Stop generating" className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15"><Square size={14} /></button> : <button type="submit" disabled={!input.trim()} aria-label="Send message" className="flex size-9 items-center justify-center rounded-xl bg-violet-300 text-[#171020] transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp size={17} /></button>}
            </div>
          </form>
          <p className="mt-3 text-center text-[10px] text-zinc-700">Lucy can make mistakes. Review important information before acting on it.</p>
        </div>
      </section>
    </main>
  );
}
