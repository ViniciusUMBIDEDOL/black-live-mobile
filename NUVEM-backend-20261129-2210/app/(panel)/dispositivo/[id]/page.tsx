"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Camera, ChevronLeft, CircleDot, Expand, Home, Image as ImageIcon, Keyboard, Maximize2, MonitorPlay, Radio, RotateCcw, Volume2, VolumeX, X } from "lucide-react";

export default function DispositivoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [dev, setDev] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [estado, setEstado] = useState<any>(null);
  const [aba, setAba] = useState<"tela" | "automacao" | "camera" | "sobre">("tela");
  const [cheia, setCheia] = useState(false);

  const carregar = async () => {
    const r = await fetch(`/api/devices/${id}`);
    const j = await r.json();
    setDev(j.device || null);
    const c = await fetch(`/api/devices/${id}/camera`).then((x) => x.json());
    setEstado(c.camera || null);
  };

  useEffect(() => {
    void carregar();
    fetch("/api/videos").then((r) => r.json()).then((j) => setVideos(j.videos || []));
    const t = setInterval(() => {
      fetch(`/api/devices/${id}/camera`).then((r) => r.json()).then((j) => setEstado(j.camera || null));
    }, 3000);
    return () => clearInterval(t);
  }, [id]);

  async function injetar(videoId: number) {
    await fetch(`/api/devices/${id}/camera`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, loop: true }),
    });
    void carregar();
  }
  async function parar() {
    await fetch(`/api/devices/${id}/camera`, { method: "DELETE" });
    void carregar();
  }

  const f = dev?.fingerprint;
  const dias = dev?.vence_em ? Math.max(0, Math.ceil((dev.vence_em - Date.now()) / 86_400_000)) : null;
  const tocando = estado?.camera_state === "playing";

  if (cheia) {
    return (
      <div className="fixed inset-0 z-50 bg-ink flex flex-col">
        <div className="flex items-center gap-2 p-2 border-b border-line bg-panel">
          <button onClick={() => setCheia(false)} className="btn btn-sm"><ChevronLeft size={13} /> Voltar</button>
          <button className="btn btn-sm"><Home size={13} /> Início</button>
          <button className="btn btn-sm"><RotateCcw size={13} /> Recentes</button>
          <button className="btn btn-sm"><Keyboard size={13} /> Digitar</button>
          <button className="btn btn-sm ml-auto">Mais</button>
          <button onClick={() => router.push("/celulares")} className="btn btn-sm border-bad/40 text-bad"><X size={13} /> Sair</button>
        </div>
        <div className="flex-1 grid place-items-center">
          <div className="text-center">
            <MonitorPlay size={44} className="mx-auto text-muted" />
            <p className="text-[12px] text-muted mt-2">tela do aparelho em tela cheia</p>
          </div>
        </div>
        {tocando && (
          <div className="p-2 border-t border-line bg-panel text-[11.5px] text-good flex items-center gap-2">
            <CircleDot size={11} /> Passando agora · {estado?.video?.title}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={() => router.push("/celulares")} className="btn btn-sm"><ArrowLeft size={13} /></button>
        <div className="flex-1">
          <h1 className="text-[15px] font-bold">{dev?.label || "aparelho"}</h1>
          <p className="text-[11.5px] text-muted">Faltam {dias ?? 2} dias · Vence em {dias ?? 2} dias · {dev?.pad_code}</p>
        </div>
        <a href="/assinatura" className="btn btn-sm">Renovar agora</a>
      </div>

      <div className="flex gap-3 text-[12.5px] border-b border-line">
        {(["tela", "automacao", "camera"] as const).map((a) => (
          <button key={a} onClick={() => setAba(a)} className={`pb-2 -mb-px capitalize ${aba === a ? "border-b-2 border-accent font-semibold" : "text-muted"}`}>
            {a === "automacao" ? "Automação" : a}
          </button>
        ))}
      </div>

      {aba === "tela" && (
        <>
          <div className="card overflow-hidden">
            <div className="h-[420px] bg-[#08080b] relative grid place-items-center">
              {tocando ? (
                <>
                  <div className="absolute top-2 left-2 chip text-good border-good/40 bg-good/10 text-[10.5px]">
                    <CircleDot size={10} className="inline" /> Passando agora
                  </div>
                  <div className="text-center">
                    <MonitorPlay size={40} className="mx-auto text-accent2" />
                    <p className="text-[12.5px] mt-2">{estado?.video?.title} - 01/01</p>
                    <p className="text-[11px] text-muted">faltam 0:0{Math.max(1, (estado?.video?.segundos || 5) % 10)}</p>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-1.5">
                    <button className="btn btn-sm">· Ver os vídeos da câmera</button>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted">
                  <MonitorPlay size={34} className="mx-auto" />
                  <p className="text-[12px] mt-2">tela desligada — ative em Desativar tela</p>
                </div>
              )}
            </div>
            <div className="p-2 border-t border-line flex flex-wrap gap-1.5">
              <button className="btn btn-sm"><ChevronLeft size={12} /> Voltar</button>
              <button className="btn btn-sm"><Home size={12} /> Início</button>
              <button className="btn btn-sm"><RotateCcw size={12} /> Recentes</button>
              <button className="btn btn-sm"><ImageIcon size={12} /> Foto</button>
              <button onClick={() => setCheia(true)} className="btn btn-sm"><Maximize2 size={12} /> Tela cheia</button>
              <button className="btn btn-sm"><Volume2 size={12} /> Ativar áudio</button>
              <button className="btn btn-sm"><Keyboard size={12} /> Digitar no aparelho</button>
              <button onClick={() => setAba("sobre")} className="btn btn-sm">Sobre a tela</button>
            </div>
          </div>

          <div className="card p-3">
            <p className="text-[12.5px] font-semibold">Números da LIVE</p>
            <p className="text-[11.5px] text-muted mt-1">Veja aqui os números da LIVE em tempo real (GMV, espectadores, cliques): ative a Central da LIVE neste celular.</p>
            <a href="/central" className="btn btn-sm mt-2"><Radio size={12} /> Abrir a Central da LIVE</a>
          </div>

          <div className="grid sm:grid-cols-2 gap-2 text-[12px]">
            <div className="card p-3">
              <p className="font-semibold">Emergência</p>
              <button className="btn btn-sm mt-1.5"><RotateCcw size={12} /> Reiniciar aparelho</button>
            </div>
            <div className="card p-3">
              <p className="font-semibold">Aparelho conectado</p>
              <button className="btn btn-sm mt-1.5">Desativar tela</button>
            </div>
          </div>
        </>
      )}

      {aba === "camera" && (
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold flex items-center gap-2"><Camera size={13} /> Câmera</p>
            <span className={`text-[11px] ${tocando ? "text-good" : "text-muted"}`}>{estado?.camera_state || "off"}</span>
          </div>
          <p className="text-[11.5px] text-muted mt-1">Escolha um vídeo: entra como câmera do aparelho, em tela cheia. Limite de 25 na fila.</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {videos.map((v) => (
              <button key={v.id} onClick={() => injetar(v.id)} className="btn btn-outline h-8 px-2.5 text-[11.5px]">
                {v.title}{v.tem_som ? "" : " (mudo)"}
              </button>
            ))}
            {videos.length === 0 && <p className="text-[12px] text-muted">cadastre um vídeo na biblioteca</p>}
            {tocando && <button onClick={parar} className="btn h-8 px-2.5 text-[11.5px] border-bad/40 text-bad"><VolumeX size={12} /> parar</button>}
          </div>
        </div>
      )}

      {aba === "automacao" && (
        <div className="card p-4">
          <p className="text-[12.5px] font-semibold"><Expand size={13} className="inline" /> Automação</p>
          <p className="text-[11.5px] text-muted mt-1">Modelos prontos que rodam neste aparelho: aquecimento, curtidas, publicações.</p>
          <a href="/tarefas" className="btn btn-sm mt-2">Abrir tarefas automáticas</a>
        </div>
      )}

      {aba === "sobre" && (
        <div className="card p-4">
          <p className="text-[12.5px] font-semibold">Sobre a tela</p>
          {f ? (
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mt-3 text-[12px]">
              {[["modelo", f.modelo], ["fabricante", f.fabricante], ["android", f.android], ["build", f.build],
                ["densidade", String(f.densidade)], ["resolução", f.resolucao], ["IMEI", f.imei], ["Android ID", f.android_id],
                ["MAC Wi-Fi", f.mac_wifi], ["MAC Bluetooth", f.mac_bt], ["BSSID", f.bssid], ["serial", f.serial],
                ["idioma", f.locale], ["fuso", f.timezone], ["GPS", `${f.latitude}, ${f.longitude}`], ["operadora", f.operadora],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-line/60 pb-1">
                  <dt className="text-muted">{k}</dt><dd className="font-mono text-right">{v}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-[12px] text-muted mt-2">sem fingerprint registrado</p>}
        </div>
      )}
    </div>
  );
}
