"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Smartphone, Battery, Signal, Wifi, Play, Square, RotateCw, MoreHorizontal,
  Layers, Tag, MapPin, Loader2, Fingerprint,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Onboarding } from "@/components/onboarding";

type Device = {
  id: number; pad_code: string; label: string; model: string; android: string;
  region: string; proxy: string | null; status: string;
};

export default function Celulares() {
  const [list, setList] = useState<Device[] | null>(null);
  const [sel, setSel] = useState<number[]>([]);
  const [criando, setCriando] = useState(false);

  const carregar = useCallback(async () => {
    const r = await fetch("/api/devices");
    if (r.ok) setList((await r.json()).devices);
    else setList([]);
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const toggle = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  async function criar() {
    setCriando(true);
    await fetch("/api/devices", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: "novo-" + (Math.random() * 900 + 100).toFixed(0) }),
    });
    await carregar();
    setCriando(false);
  }

  async function alternar(d: Device) {
    await fetch(`/api/devices/${d.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: d.status === "live" ? "idle" : "live" }) });
    await carregar();
  }

  async function excluir(id: number) {
    await fetch(`/api/devices/${id}`, { method: "DELETE" });
    await carregar();
  }

  const vivos = (list || []).filter((d) => d.status === "live").length;

  return (
    <div className="max-w-[1240px]">
      <PageHeader
        eyebrow="Frota"
        title="Celulares"
        sub="Cada aparelho é uma instância dedicada, com região, IP e estado próprios."
        action={<button className="btn btn-primary" onClick={criar} disabled={criando}>
          {criando ? <Loader2 size={15} className="animate-spin" /> : <Smartphone size={15} />} Criar celular
        </button>}
      />

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Link href="/grupo-vip" className="flex-1 min-w-[240px] rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-[12px]">
          <span className="chip text-accent2 border-accent2/30 bg-accent2/10 mr-2">NOVO</span>
          Grupo VIP: network de quem passa de R$ 2.000 em vendas
        </Link>
        <Link href="/afiliados" className="flex-1 min-w-[240px] rounded-xl border border-line bg-panel2/60 px-3 py-2 text-[12px]">
          Indique e ganhe <b>20% por 24 meses</b> → quero indicar
        </Link>
      </div>

      <Onboarding />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="chip text-muted">todos ({list?.length ?? 0})</span>
        <span className="chip text-good border-good/30 bg-good/10"><span className="live-dot h-1.5 w-1.5 rounded-full bg-good" /> ao vivo ({vivos})</span>
        <span className="chip text-muted">parados ({(list?.length ?? 0) - vivos})</span>
        <button className="btn btn-sm btn-ghost"><Layers size={13} /> Controle de grupo</button>
        <button className="btn btn-sm btn-ghost">Modo de visualização</button>
        <span className="ml-auto text-[12px] text-muted">{sel.length} selecionado(s)</span>
        {sel.length > 0 && (
          <>
            <button className="btn btn-sm"><Layers size={13} /> Agrupar</button>
            <button className="btn btn-sm"><Tag size={13} /> Etiquetar</button>
            <button className="btn btn-sm"><RotateCw size={13} /> Reiniciar</button>
          </>
        )}
      </div>

      {list === null && <p className="text-[13px] text-muted">carregando…</p>}
      {list?.length === 0 && (
        <div className="card p-8 text-center">
          <Smartphone size={22} className="mx-auto text-muted" />
          <p className="text-[13px] font-medium mt-2">Nenhum celular ainda</p>
          <p className="text-[12px] text-muted">Crie o primeiro para liberar a operação.</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {(list || []).map((d) => {
          const live = d.status === "live";
          return (
            <div key={d.id} className={`card card-hover p-4 ${sel.includes(d.id) ? "border-accent/60" : ""}`}>
              <div className="flex items-start gap-3">
                <button onClick={() => toggle(d.id)}
                  className={`mt-0.5 h-4 w-4 rounded border ${sel.includes(d.id) ? "bg-accent border-accent" : "border-line"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold truncate">{d.label}</p>
                    {live && <span className="chip text-good border-good/30 bg-good/10">ao vivo</span>}
                  </div>
                  <p className="text-[11px] text-muted truncate">{d.pad_code} · {d.model} · Android {d.android}</p>
                </div>
                <button className="text-muted hover:text-text"><MoreHorizontal size={16} /></button>
              </div>

              <div className="mt-3 h-24 rounded-lg border border-line/70 bg-ink/60 grid place-items-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(59,130,246,.18),transparent_65%)]" />
                <Smartphone size={26} className={live ? "text-good" : "text-muted"} />
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] text-muted">
                <span className="flex items-center gap-1"><MapPin size={12} /> {d.region}</span>
                <span className="flex items-center gap-1"><Wifi size={12} /> {d.proxy || "—"}</span>
                <span className="flex items-center gap-1"><Battery size={12} /> 80%</span>
                <span className="flex items-center gap-1"><Signal size={12} /> 4G</span>
              </div>

              <div className="flex gap-2 mt-3">
                <button onClick={() => alternar(d)} className={`btn btn-sm flex-1 ${live ? "" : "btn-primary"}`}>
                  {live ? <><Square size={12} /> Parar</> : <><Play size={12} /> Abrir</>}
                </button>
                <Link href={`/dispositivo/${d.id}`} className="btn btn-sm btn-ghost" title="identidade e câmera">
                  <Fingerprint size={12} />
                </Link>
                <button onClick={() => excluir(d.id)} className="btn btn-sm btn-ghost" title="excluir">×</button>
                <button className="btn btn-sm btn-ghost"><RotateCw size={12} /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
