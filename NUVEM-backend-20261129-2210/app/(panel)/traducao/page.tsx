"use client";

import { useCallback, useEffect, useState } from "react";
import { Languages, Film, Mic, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const IDIOMAS = [
  ["EN", "Inglês"], ["ES", "Espanhol"], ["TH", "Tailandês"],
  ["MS", "Malaio"], ["VI", "Vietnamita"], ["FIL", "Filipino"],
];

export default function Traducao() {
  const [d, setD] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [videoId, setVideoId] = useState<number | null>(null);
  const [modo, setModo] = useState<"voz" | "lipsync">("voz");
  const [idiomas, setIdiomas] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    setD(await fetch("/api/traducao").then((r) => r.json()).catch(() => null));
    const v = await fetch("/api/videos").then((r) => r.json()).catch(() => ({ videos: [] }));
    setVideos(v.videos || []);
    if (!videoId && v.videos?.length) setVideoId(v.videos[0].id);
  }, [videoId]);
  useEffect(() => { void carregar(); }, [carregar]);

  const video = videos.find((v) => v.id === videoId);
  const minutos = Math.max(0.1, (video?.segundos || video?.seconds || 6) / 60);
  const tabela = d?.tabela || { voz: 70, lipsync: 840 };
  const estimado = Math.round(tabela[modo] * minutos) * idiomas.length;

  const alternar = (sigla: string) =>
    setIdiomas((s) => (s.includes(sigla) ? s.filter((x) => x !== sigla) : s.length >= 6 ? s : [...s, sigla]));

  async function traduzir() {
    if (!videoId || idiomas.length === 0) { setMsg("escolha vídeo e idiomas"); return; }
    const r = await fetch("/api/traducao", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, modo, idiomas }),
    });
    const j = await r.json();
    setMsg(r.ok ? `job ${j.id} na fila · R$ ${(j.cents / 100).toFixed(2)}` : j.error);
    void carregar();
  }

  return (
    <div className="max-w-[900px]">
      <PageHeader eyebrow="ferramenta" title="Tradução de vídeo"
        sub="Troca a fala mantendo a imagem. O original fica intacto." />

      <div className="card p-3 mb-4">
        <p className="text-[11px] uppercase tracking-wider text-muted">1 · vídeo</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {videos.map((v) => (
            <button key={v.id} onClick={() => setVideoId(v.id)}
              className={`chip ${videoId === v.id ? "border-accent text-text bg-accent/15" : "text-muted"}`}>
              <Film size={11} /> {v.title}
            </button>
          ))}
          {videos.length === 0 && <p className="text-[12px] text-muted">envie um vídeo na biblioteca</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-2 mb-4">
        {[
          { k: "voz" as const, t: "Tradução de voz", d: "troca a fala e mantém a imagem", p: tabela.voz },
          { k: "lipsync" as const, t: "Com sincronia labial", d: "ajusta o movimento da boca", p: tabela.lipsync },
        ].map((m) => (
          <button key={m.k} onClick={() => setModo(m.k)}
            className={`p-3 rounded-xl border text-left ${modo === m.k ? "border-accent bg-accent/10" : "border-line/70 bg-panel2/60"}`}>
            {m.k === "voz" ? <Mic size={15} className="text-accent2" /> : <Wand2 size={15} className="text-accent2" />}
            <p className="text-[13px] font-semibold mt-2">{m.t}</p>
            <p className="text-[11px] text-muted">{m.d}</p>
            <p className="text-[11px] text-accent2 mt-1">R$ {(m.p / 100).toFixed(2)} por minuto</p>
          </button>
        ))}
      </div>

      <div className="card p-3 mb-4">
        <p className="text-[11px] uppercase tracking-wider text-muted">2 · idiomas (até 6)</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {IDIOMAS.map(([sigla, nome]) => (
            <button key={sigla} onClick={() => alternar(sigla)}
              className={`chip ${idiomas.includes(sigla) ? "border-accent text-text bg-accent/15" : "text-muted"}`}>
              {nome}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted mt-2">cada idioma gera um vídeo novo e é cobrado separado</p>
      </div>

      <div className="card p-3 flex items-center justify-between">
        <div className="text-[12px]">
          <p>estimativa: <b>R$ {(estimado / 100).toFixed(2)}</b> ({minutos.toFixed(1)} min × {idiomas.length} idioma(s))</p>
          <p className="text-[11px] text-muted">saldo: R$ {((d?.saldo_cents || 0) / 100).toFixed(2)}</p>
        </div>
        <button onClick={traduzir} className="btn btn-primary"><Languages size={14} /> traduzir</button>
      </div>

      {msg && <p className="text-[12px] text-warn mt-3">{msg}</p>}

      <h2 className="text-[13px] font-bold mt-6 mb-2">histórico</h2>
      <div className="card divide-y divide-line">
        {(d?.jobs || []).length === 0 && <p className="p-4 text-[12px] text-muted">nenhuma tradução</p>}
        {(d?.jobs || []).map((j: any) => (
          <div key={j.id} className="p-3 text-[12px] flex justify-between">
            <span>{j.title} · {j.idiomas}</span>
            <span className={j.status === "pronto" ? "text-good" : "text-muted"}>{j.status} · R$ {(j.cents / 100).toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
