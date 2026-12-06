"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, MessageSquare, Plus, Send, Sparkles } from "lucide-react";

type Conversation={id:string;title:string;last_message:string|null;updated_at:string};
type Message={id:string;role:string;content:string;created_at:string};

export default function ChatPage(){
  const [conversations,setConversations]=useState<Conversation[]>([]);
  const [activeId,setActiveId]=useState("");
  const [messages,setMessages]=useState<Message[]>([]);
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(true);
  const [sending,setSending]=useState(false);
  const [error,setError]=useState("");
  const [aiConfigured,setAiConfigured]=useState<boolean|null>(null);
  const bottomRef=useRef<HTMLDivElement>(null);

  async function loadConversations(){
    const response=await fetch("/api/conversations");
    const data=await response.json();
    if(response.ok)setConversations(data.conversations||[]);
    else setError(data.error||"Could not load conversations.");
    setLoading(false);
  }
  async function openConversation(id:string){
    setActiveId(id);setError("");
    const response=await fetch("/api/conversations/"+id);
    const data=await response.json();
    if(response.ok)setMessages(data.messages||[]);
    else setError(data.error||"Could not load this conversation.");
  }
  async function createConversation(){
    const response=await fetch("/api/conversations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:"New conversation"})});
    const data=await response.json();
    if(!response.ok){setError(data.error||"Could not create a conversation.");return;}
    setConversations(current=>[data.conversation,...current]);setActiveId(data.conversation.id);setMessages([]);
  }

  async function archiveConversation(id:string){
    const response=await fetch("/api/conversations/"+id,{method:"DELETE"});
    const data=await response.json();
    if(!response.ok){setError(data.error||"Could not archive conversation.");return;}
    setConversations(current=>current.filter(conversation=>conversation.id!==id));
    if(activeId===id){setActiveId("");setMessages([]);}
  }
  useEffect(()=>{let active=true;fetch("/api/ai/status").then(response=>response.ok?response.json():null).then(data=>{if(active&&data)setAiConfigured(Boolean(data.configured));}).catch(()=>{if(active)setAiConfigured(false);});fetch("/api/conversations").then(async response=>({ok:response.ok,data:await response.json()})).then(({ok,data})=>{if(!active)return;if(ok)setConversations(data.conversations||[]);else setError(data.error||"Could not load conversations.");setLoading(false);}).catch(()=>{if(active){setError("Could not load conversations.");setLoading(false);}});return ()=>{active=false;};},[]);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[messages]);

  async function sendMessage(event:React.FormEvent){
    event.preventDefault();
    if(!input.trim()||sending)return;
    let conversationId=activeId;
    const content=input.trim();
    setSending(true);setError("");
    try{
      if(!conversationId){
        const createResponse=await fetch("/api/conversations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:content.slice(0,80)})});
        const createData=await createResponse.json();
        if(!createResponse.ok)throw new Error(createData.error||"Could not create a conversation.");
        conversationId=createData.conversation.id;setActiveId(conversationId);setConversations(current=>[createData.conversation,...current]);
      }
      setInput("");
      const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({conversationId,content})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Lucy could not respond. Please try again.");
      setMessages(current=>[...current,{id:"user-"+Date.now(),role:"user",content,created_at:new Date().toISOString()},data.message]);
      loadConversations();
    }catch(caught){
      setInput(content);
      setError(caught instanceof Error?caught.message:"A network error interrupted the request. Please try again.");
    }finally{
      setSending(false);
    }
  }

  return <div className="grid min-h-[calc(100vh-9rem)] gap-5 xl:grid-cols-[280px_1fr]">
    <aside className="rounded-2xl border border-white/[0.08] bg-[#101014] p-4"><div className="flex items-center justify-between"><div><h1 className="text-sm font-semibold">Conversations</h1><p className="mt-1 text-[11px] text-zinc-600">Your saved chats</p></div><button onClick={createConversation} aria-label="New conversation" className="rounded-lg bg-violet-300/10 p-2 text-violet-200 hover:bg-violet-300/20"><Plus size={17}/></button></div><button onClick={createConversation} className="mt-5 flex w-full items-center gap-2 rounded-xl border border-white/[0.08] px-3 py-3 text-left text-xs text-zinc-300 hover:bg-white/[0.04]"><Plus size={15}/> New conversation</button><div className="mt-4 space-y-1">{loading?<p className="py-4 text-xs text-zinc-600">Loading chats...</p>:conversations.map(conversation=><div key={conversation.id} className={"flex items-center gap-1 rounded-xl pr-2 transition "+(activeId===conversation.id?"bg-violet-300/10":"hover:bg-white/[0.04]")}><button onClick={()=>openConversation(conversation.id)} className={"min-w-0 flex-1 rounded-xl px-3 py-3 text-left "+(activeId===conversation.id?"text-violet-100":"text-zinc-400")}><span className="block truncate text-xs font-medium">{conversation.title||"New conversation"}</span><span className="mt-1 block truncate text-[10px] text-zinc-600">{conversation.last_message||"No messages yet"}</span></button><button onClick={()=>archiveConversation(conversation.id)} aria-label="Archive conversation" className="rounded-lg p-2 text-zinc-600 hover:bg-white/[0.06] hover:text-zinc-300"><Archive size={13}/></button></div>)}</div></aside>
    <section className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101014]"><div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-4"><span className="flex size-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><Sparkles size={18}/></span><div><h2 className="text-sm font-semibold">Ask Lucy</h2><p className="text-[11px] text-zinc-600">AI assistant · Secure workspace chat</p></div><span className={"ml-auto rounded-full border px-2.5 py-1 text-[10px] "+(aiConfigured?"border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200":"border-amber-300/15 bg-amber-300/[0.06] text-amber-200")}>{aiConfigured===null?"Checking AI":aiConfigured?"AI ready":"AI setup needed"}</span></div>
      <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">{messages.length?messages.map(message=><div key={message.id} className={"flex gap-3 "+(message.role==="user"?"justify-end":"justify-start")}><div className={"max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 "+(message.role==="user"?"bg-violet-300 text-[#171020]":"border border-white/[0.08] bg-white/[0.035] text-zinc-200")}>{message.content}</div></div>):<div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center"><span className="flex size-14 items-center justify-center rounded-2xl bg-violet-300/10 text-violet-200"><MessageSquare size={24}/></span><h3 className="mt-5 text-lg font-semibold">A clearer way to think out loud.</h3><p className="mt-2 text-sm leading-6 text-zinc-500">Start a conversation with Lucy. Your chats are saved in this workspace. Connect an AI provider in deployment settings to activate generated replies.</p><div className="mt-6 grid w-full gap-2 sm:grid-cols-2"><button onClick={()=>setInput("Help me plan a new project from idea to launch.")} className="rounded-xl border border-white/[0.08] p-3 text-left text-xs text-zinc-400 hover:border-violet-300/20">Plan a project</button><button onClick={()=>setInput("Help me break a large goal into manageable tasks.")} className="rounded-xl border border-white/[0.08] p-3 text-left text-xs text-zinc-400 hover:border-violet-300/20">Break down a goal</button></div></div>}{sending&&<p className="text-xs text-violet-200">Lucy is working on your request...</p>}<div ref={bottomRef}/></div>
      {error&&<p role="alert" className="mx-5 mb-3 rounded-xl border border-amber-300/15 bg-amber-300/[0.05] px-3 py-2 text-xs leading-5 text-amber-100">{error}</p>}
      <form onSubmit={sendMessage} className="border-t border-white/[0.07] p-4 sm:p-5"><div className="flex items-end gap-3 rounded-2xl border border-white/10 bg-black/20 p-2"><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();(e.currentTarget.form as HTMLFormElement)?.requestSubmit();}}} rows={2} maxLength={8000} placeholder="Message Lucy..." className="max-h-40 min-h-12 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-zinc-600"/><button disabled={sending||!input.trim()} aria-label="Send message" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-[#171020] transition hover:bg-violet-200 disabled:opacity-40"><Send size={17}/></button></div><p className="mt-2 text-[10px] text-zinc-700">Enter to send · Shift + Enter for a new line</p></form>
    </section>
  </div>;
}
