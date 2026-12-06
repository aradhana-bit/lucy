export default function WorkspaceLoading(){
  return <div className="animate-pulse space-y-7">
    <div className="space-y-3"><div className="h-3 w-28 rounded bg-white/10"/><div className="h-9 w-64 rounded bg-white/10"/><div className="h-4 w-80 max-w-full rounded bg-white/[0.06]"/></div>
    <div className="h-48 rounded-3xl border border-white/[0.06] bg-white/[0.025]"/>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(item=><div key={item} className="h-28 rounded-2xl border border-white/[0.06] bg-white/[0.025]"/>)}</div>
    <div className="grid gap-6 xl:grid-cols-2"><div className="h-72 rounded-2xl border border-white/[0.06] bg-white/[0.025]"/><div className="h-72 rounded-2xl border border-white/[0.06] bg-white/[0.025]"/></div>
  </div>;
}
