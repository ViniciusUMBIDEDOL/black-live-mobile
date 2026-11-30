"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Play, Loader2, X, Store } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Auto = { id: number; slug: string; nome: string; plataforma: string; descricao: string; versao_app: string | null };
type Exec = { id: number; status: string; log: string; automacao_id: number; device_id: number };

const ORDEM_PLATAFORMAS = ["Facebook", "Google", "Instagram", "KakaoTalk", "LINE", "Linkedin", "Pinterest", "Reddit", "SHEIN", "Spotify", "Telegram", "Threads", "TikTok", "WhatsApp", "WorldTalk", "X", "YouTube"];

export default function Tarefas() {
  const [aba, setAba] = useState<"loja" | "tarefas">("loja");
  const [lista, setLista] = useState<Auto[]>([]);
  const [plataformas, setPlataformas] = useState<any[]>([]);
  const [plat, setPlat] = useState("");
  const [devices, setDevices] = useState<any[]>([]);
  const [sel, setSel] = useState<number[]>([]);
  const [execs, setExecs] = useState<Exec[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    const j = await fetch("/api/automacoes" + (plat ? `?plataforma=${encodeURIComponent(plat)}` : "")).then((r) => r.json());
    setLista(j.automacoes || []); setPlataformas(j.plataformas || []);
    const d = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(d.devices || []);
    const e = await fetch("/api/automacoes?execucoes=1").then((r) => r.json()).catch(() => ({}));
    if (e.execucoes) setExecs(e.execucoes);
  }, [plat]);
  useEffect(() => { void carregar(); }, [carregar]);
  useEffect(() => {
    const t = setInterval(() => {
      fetch("/api/automacoes?execucoes=1").then((r) => r.json()).then((j) => j.execucoes && setExecs(j.execucoes)).catch(() => {});
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const alternar = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 16 ? s : [...s, id]));
  const ordenadas = [...plataformas].sort((a, b) => ORDEM_PLATAFORMAS.indexOf(a.plataforma) - ORDEM_PLATAFORMAS.indexOf(b.plataforma));

  async function usar(auto: Auto) {
    if (sel.length === 0) { setMsg("selecione ao menos um aparelho"); return; }
    setBusy(auto.id); setMsg("");
    const r = await fetch("/api/automacoes", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ automacaoId: auto.id, deviceIds: sel }),
    });
    const j = await r.json();
    setMsg(r.ok ? `${j.em} execução(ões) na fila` : j.error);
    setBusy(null);
  }

  return (
    <div className="max-w-[1150px]">
      <PageHeader eyebrow="automação" title="Tarefas automáticas"
        sub="Modelos prontos que rodam nos seus celulares: aquecimento de conta, curtidas, publicações e mais. Escolha o modelo e os celulares." />

      <div className="card p-3 mb-3">
        <p className="text-[11px] uppercase tracking-wider text-muted">aparelhos ({sel.length}/16)</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {devices.map((d) => (
            <button key={d.id} onClick={() => alternar(d.id)}
              className={`chip ${sel.includes(d.id) ? "border-accent text-text bg-accent/15" : "text-muted"}`}>
              {d.label} {sel.includes(d.id) && <X size={10} className="inline" />}
            </button>
          ))}
          {devices.length === 0 && <p className="text-[12px] text-muted">alugue um aparelho</p>}
        </div>
      </div>

      <div className="flex gap-4 border-b border-line mb-3 text-[13px]">
        <button onClick={() => setAba("loja")} className={`pb-2 -mb-px flex items-center gap-1.5 ${aba === "loja" ? "border-b-2 border-accent font-semibold" : "text-muted"}`}>
          <Store size={13} /> Loja de modelos
        </button>
        <button onClick={() => setAba("tarefas")} className={`pb-2 -mb-px flex items-center gap-1.5 ${aba === "tarefas" ? "border-b-2 border-accent font-semibold" : "text-muted"}`}>
          <Bot size={13} /> Tarefas {execs.length > 0 && <span className="chip text-[10px]">{execs.length}</span>}
        </button>
      </div>

      {aba === "loja" && (
        <>
          <div className="flex flex-wrap gap-1.5 mb-3">
            <button onClick={() => setPlat("")} className={`chip ${!plat ? "border-accent text-text" : "text-muted"}`}>Todas as plataformas</button>
            {ordenadas.map((p) => (
              <button key={p.plataforma} onClick={() => setPlat(p.plataforma)}
                className={`chip ${plat === p.plataforma ? "border-accent text-text" : "text-muted"}`}>
                {p.plataforma} {p.n}
              </button>
            ))}
          </div>
          {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {lista.map((a) => (
              <div key={a.id} className="card card-hover p-3.5 flex flex-col">
                <p className="text-[13px] font-semibold leading-snug">{a.nome}</p>
                <p className="text-[11.5px] text-muted mt-1.5 line-clamp-3 flex-1">{a.descricao}</p>
                <div className="flex items-center justify-between mt-3">
                  <button onClick={() => usar(a)} disabled={busy === a.id} className="btn btn-sm">
                    {busy === a.id ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />} Usar
                  </button>
                  <span className="text-[10.5px] text-muted">{a.plataforma}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {aba === "tarefas" && (
        <div className="card divide-y divide-line">
          {execs.length === 0 && <p className="p-4 text-[12px] text-muted">nada rodando ainda</p>}
          {execs.map((e) => (
            <div key={e.id} className="p-3 text-[12px] flex items-center justify-between">
              <span className="text-muted">#{e.id} · aparelho {e.device_id} · modelo {e.automacao_id}</span>
              <span className={e.status === "feito" ? "text-good" : e.status === "fila" ? "text-muted" : "text-warn"}>
                {e.status} {e.log ? `· ${e.log}` : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
