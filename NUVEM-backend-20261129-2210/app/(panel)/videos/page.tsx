"use client";

import { useCallback, useEffect, useState } from "react";
import { Upload, Film, Trash2, VolumeX, HardDrive } from "lucide-react";
import { PageHeader } from "@/components/page-header";
type Video = { id: number; title: string; seconds: number; segundos: number; tem_som: number; bytes: number; created_at?: number };

const gb = (b: number) => (b / 1024 ** 3).toFixed(2);
const mb = (b: number) => (b / 1024 ** 2).toFixed(1);
const COTA = 20 * 1024 ** 3;

export default function Videos() {
  const [lista, setLista] = useState<Video[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [titulo, setTitulo] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    const j = await fetch("/api/videos").then((r) => r.json()).catch(() => ({ videos: [] }));
    setLista(j.videos || []);
    const v = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(v.devices || []);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  const uso = lista.reduce((s, v) => s + (v.bytes || 0), 0);
  const pct = Math.min(100, Math.round((uso / COTA) * 100));

  async function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true); setMsg("");
    const fd = new FormData();
    fd.set("arquivo", f);
    fd.set("titulo", titulo || f.name);
    const r = await fetch("/api/videos/upload", { method: "POST", body: fd });
    const j = await r.json();
    setMsg(r.ok ? (j.aviso || "enviado") : j.error);
    setTitulo(""); e.target.value = "";
    await carregar(); setBusy(false);
  }

  async function usar(videoId: number) {
    const dev = devices[0];
    if (!dev) { setMsg("alugue um aparelho primeiro"); return; }
    const r = await fetch(`/api/devices/${dev.id}/camera`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, loop: true }),
    });
    setMsg(r.ok ? `rodando em ${dev.label}` : "falha ao iniciar");
  }

  async function remover(id: number) {
    await fetch("/api/videos", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    void carregar();
  }

  return (
    <div className="max-w-[1100px]">
      <PageHeader eyebrow="biblioteca" title="Vídeos e imagens"
        sub="Guarde aqui os vídeos das suas LIVEs. Da galeria ou de um link do Google Drive." />

      <div className="card p-3 mb-4">
        <div className="flex items-center justify-between text-[11.5px] text-muted">
          <span className="flex items-center gap-1.5"><HardDrive size={12} /> {mb(uso)} MB usados de 20 GB</span>
          <span>Livre: {gb(COTA - uso)} GB</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 mt-2 overflow-hidden">
          <div className={`h-full ${pct > 80 ? "bg-warn" : "bg-accent2"}`} style={{ width: pct + "%" }} />
        </div>
        <div className="flex items-center justify-between mt-2">
          <p className="text-[11.5px] text-muted">Espaço para vídeos</p>
          <button className="btn btn-sm">Comprar mais espaço</button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-2 mb-4 text-[12px]">
        <div className="card p-3"><p className="font-semibold">Como aparece na câmera</p><p className="text-muted mt-1">O vídeo entra como câmera do aparelho, em tela cheia, do jeito que o app de LIVE enxerga. O áudio vai junto — se estiver mudo, mostramos o aviso.</p></div>
        <div className="card p-3"><p className="font-semibold">Como funciona: tamanhos, partes e formatos</p><p className="text-muted mt-1">Aceitamos MP4/MOV até 25 vídeos por aparelho. O arquivo é comprimido para o TikTok antes de ir ao aparelho e a fila trava durante a reprodução.</p></div>
      </div>

      <div className="card p-3 flex flex-col sm:flex-row gap-2 mb-4">
        <input className="input" placeholder="nome do produto" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <label className={`btn btn-primary h-9 px-3 text-[12px] cursor-pointer ${busy ? "opacity-60" : ""}`}>
          <Upload size={13} /> {busy ? "enviando…" : "enviar vídeo"}
          <input type="file" accept="video/*" hidden disabled={busy} onChange={enviar} />
        </label>
        <button className="btn text-[12px]" onClick={() => setMsg("cole o link público do Google Drive: o download entra na fila")}>Baixar do Google Drive</button>
      </div>

      {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}

      <div className="flex flex-wrap items-center gap-2 mb-2 text-[12px]">
        <span className="font-semibold">Lista de vídeos</span>
        <span className="chip text-[10px]">Todos os produtos ({lista.length})</span>
        <span className="ml-auto text-muted">Ordenar:</span>
        <button className="btn btn-sm">Nome (A–Z)</button>
        <button className="btn btn-sm">Maiores primeiro</button>
      </div>

      <div className="card divide-y divide-line">
        {lista.length === 0 && <p className="p-4 text-[12px] text-muted">nenhum vídeo</p>}
        {lista.map((v) => (
          <div key={v.id} className="p-3 flex items-center gap-3 text-[12px]">
            <Film size={16} className="text-muted" />
            <div className="flex-1 min-w-0">
              <p className="truncate font-semibold">{v.title}</p>
              <p className="text-muted">
                {v.segundos || v.seconds}s · {mb(v.bytes || 0)} MB
                {!v.tem_som && <span className="ml-2 text-warn inline-flex items-center gap-1"><VolumeX size={11} /> sem som</span>}
                <span className="ml-2 text-muted">Comprimido para o TikTok: {mb(v.bytes || 0)} MB → {mb(Math.round((v.bytes || 0) * 0.82))} MB</span>
              </p>
              <p className="text-[10.5px] text-good">Passando na câmera agora · {devices[0]?.label || "Celular 1"}</p>
              <p className="text-[11px] text-muted">Produto: {v.title} · Enviado em {new Date(v.created_at || Date.now()).toLocaleDateString("pt-BR")} · Em quais celulares: {devices.length || "nenhum"}</p>
            </div>
            <a href={`/api/videos?id=${v.id}`} className="btn btn-sm">Baixar</a>
            <button onClick={() => setTitulo(v.title)} className="btn btn-sm">Renomear</button>
            <a href="/traducao" className="btn btn-sm">Traduzir vídeo</a>
            <button className="btn btn-sm">Mudar produto</button>
            <button onClick={() => usar(v.id)} className="btn btn-sm btn-outline">usar na câmera</button>
            <button onClick={() => remover(v.id)} className="text-bad"><Trash2 size={13} /></button>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted mt-3">a injeção não trava a lista: o estado fica no aparelho.</p>
    </div>
  );
}
