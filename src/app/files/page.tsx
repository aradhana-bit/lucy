"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, FileText, LoaderCircle, Sparkles, Trash2, UploadCloud } from "lucide-react";
import Link from "next/link";

type StoredFile = { id: string; name: string; kind: string; mime_type: string | null; size_bytes: number | null; created_at: string; status: string | null };

function formatSize(size: number | null) {
  if (!size) return "—";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilesPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadFiles() {
    const response = await fetch("/api/files");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load files.");
    setFiles(data.files);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/files")
      .then(async (response) => { if (!response.ok) throw new Error("Could not load your files."); return response.json() as Promise<{ files: StoredFile[] }>; })
      .then((data) => { if (active) setFiles(data.files); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load files."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function uploadFile() {
    if (!selectedFile || uploading) return;
    setUploading(true); setError(""); setNotice("");
    try {
      const request = await fetch("/api/files", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: selectedFile.name, mimeType: selectedFile.type || "application/octet-stream", size: selectedFile.size }) });
      const signed = await request.json();
      if (!request.ok) throw new Error(signed.error || "Could not prepare upload.");
      const upload = await fetch(signed.uploadUrl, { method: "PUT", headers: { "Content-Type": selectedFile.type || "application/octet-stream" }, body: selectedFile });
      if (!upload.ok) throw new Error("The file upload failed. Please retry.");
      const complete = await fetch(`/api/files/${signed.artifactId}/complete`, { method: "POST" });
      const result = await complete.json();
      if (!complete.ok) throw new Error(result.error || "The uploaded file could not be verified.");
      await loadFiles();
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setNotice("Your file is safely stored in your private workspace.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Upload failed."); }
    finally { setUploading(false); }
  }

  async function downloadFile(id: string) {
    const response = await fetch(`/api/files/${id}/download`);
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Could not prepare download."); return; }
    window.location.assign(data.url);
  }

  async function deleteFile(id: string) {
    const response = await fetch(`/api/files/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Could not delete file."); return; }
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8"><Link href="/dashboard" className="flex items-center gap-3 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={17} /> Back to workspace</Link><Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] hover:bg-violet-200">Ask Lucy <Sparkles size={14} /></Link></header>
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <span className="flex size-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><FileText size={21} /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Private files</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your documents, in one place.</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">Upload reference files and keep them connected to your Lucy workspace. Files are private and download links expire after five minutes.</p>
        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold"><UploadCloud size={17} className="text-violet-200" /> Upload a file</div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"><input ref={inputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,.json,.doc,.docx,.xls,.xlsx,.pptx,.html,.css,.js,.ts,.py,.sql" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} className="block w-full text-xs text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-medium file:text-zinc-200 hover:file:bg-white/15" /><button onClick={uploadFile} disabled={!selectedFile || uploading} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-xs font-semibold text-[#171020] hover:bg-violet-200 disabled:opacity-50">{uploading ? <LoaderCircle size={14} className="animate-spin" /> : <UploadCloud size={14} />} Upload</button></div>
          <p className="mt-3 text-[10px] text-zinc-600">PDF, Office documents, images, text and code files · Maximum 10 MB per file.</p>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-sm text-emerald-200">{notice}</p>}
        <div className="mt-10 flex items-center justify-between"><h2 className="text-sm font-semibold">Stored files</h2><span className="text-xs text-zinc-600">{files.length} files</span></div>
        {loading ? <p className="py-10 text-sm text-zinc-500">Loading files…</p> : files.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center"><FileText className="mx-auto text-zinc-600" size={26} /><p className="mt-4 text-sm text-zinc-400">No files uploaded yet.</p><p className="mt-1 text-xs text-zinc-600">Choose a file above to get started.</p></div> : <div className="mt-4 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-[#111116]">{files.map((file) => <article key={file.id} className="flex items-center gap-4 p-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-violet-200"><FileText size={17} /></span><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-medium">{file.name}</h3><p className="mt-1 text-[10px] capitalize text-zinc-600">{file.kind} · {formatSize(file.size_bytes)} · {file.status || "stored"}</p></div><button onClick={() => downloadFile(file.id)} aria-label="Download file" className="rounded-lg p-2 text-zinc-500 hover:bg-violet-300/10 hover:text-violet-200"><ArrowDownToLine size={16} /></button><button onClick={() => deleteFile(file.id)} aria-label="Delete file" className="rounded-lg p-2 text-zinc-500 hover:bg-red-400/10 hover:text-red-300"><Trash2 size={16} /></button></article>)}</div>}
      </section>
    </main>
  );
}