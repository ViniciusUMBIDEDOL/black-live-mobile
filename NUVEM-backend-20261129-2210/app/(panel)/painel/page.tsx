"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Check, ChevronRight, Filter, Layers, Plus, Search, Shield, Smartphone, Sparkles } from "lucide-react";

type Dev = { id: number; label: string; code: string; status: string; modelo?: string; vence_em?: number };

export default function Painel() {
  const [devices, setDevices] = useState<Dev[]>([]);
  const [aba, setAba] = useState<"todos" | "autorizados" | "grupos">("todos");
  const [q, setQ] = useState("");

  const carregar = useCallback(async () => {
    const d = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(d.devices || []);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  const dias = (v?: number) => (v ? Math.max(0, Math.ceil((v - Date.now()) / 86_400_000)) : 2);
  const lista = devices.filter((d) => (d.label + d.code).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-[1180px] space-y-4">

      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold">Sua primeira LIVE em 5 passos</h2>
          <span className="chip text-[10px]">2/5</span>
        </div>
        <p className="text-[11.5px] text-muted mt-1">Prepare seu celular na nuvem e comece sua primeira LIVE no TikTok.</p>
        <ol className="grid sm:grid-cols-5 gap-2 mt-3 text-[11.5px]">
          {[["Alugue seu celular", true], ["Ligue os avisos de venda", false], ["Conecte o TikTok", false], ["Coloque o vídeo na câmera", true], ["Ligue as proteções e entre ao vivo", false]].map(([t, feito], i) => (
            <li key={t as string} className={`card p-2 ${feito ? "border-good/40" : ""}`}>
              <span className="text-[10px] text-muted">{i + 1}{feito && <Check size={10} className="inline ml-1 text-good" />}</span>
              <p className={feito ? "text-muted line-through" : ""}>{t as string}</p>
            </li>
          ))}
        </ol>
        <div className="card p-3 mt-3">
          <p className="text-[10.5px] uppercase tracking-wider text-muted">próximo passo</p>
          <p className="text-[12.5px] font-semibold">Ligue os avisos de venda</p>
          <p className="text-[11.5px] text-muted mt-1">Abra Ajuda e ligue os avisos. Depois envie um teste.</p>
          <Link href="/ajuda" className="btn btn-sm mt-2">Fazer agora <ChevronRight size={12} /></Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn btn-sm">Pesquisa em lote</button>
        <button className="btn btn-sm"><Filter size={12} /> Filtrar por estado</button>
        <button className="btn btn-sm"><Layers size={12} /> Operação em lote</button>
        <button className="btn btn-sm">Controle de grupo</button>
        <button className="btn btn-sm">Modo de visualização</button>
      </div>

      <div className="flex gap-3 text-[12.5px] border-b border-line">
        {([["todos", "Todos"], ["autorizados", "Autorizados"], ["grupos", "Grupos"]] as const).map(([v, l]) => (
          <button key={v} onClick={() => setAba(v)} className={`pb-2 -mb-px ${aba === v ? "border-b-2 border-accent font-semibold" : "text-muted"}`}>{l}</button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {lista.map((d) => (
          <div key={d.id} className="card overflow-hidden">
            <div className="h-36 bg-ink grid place-items-center border-b border-line">
              <Smartphone size={26} className="text-muted" />
            </div>
            <div className="p-3">
              <p className="text-[13px] font-semibold">{d.label}</p>
              <p className="text-[11px] text-muted">{d.code}</p>
              <p className="text-[11px] text-warn mt-1">Vence em {dias(d.vence_em)} dias</p>
              <div className="flex gap-1.5 mt-2">
                <Link href={`/dispositivo/${d.id}`} className="btn btn-sm flex-1"><Smartphone size={11} /> Tela</Link>
                <Link href={`/dispositivo/${d.id}?aba=camera`} className="btn btn-sm flex-1"><Camera size={11} /> Câmera</Link>
                <Link href={`/dispositivo/${d.id}?aba=protecoes`} className="btn btn-sm flex-1"><Shield size={11} /> Proteções</Link>
              </div>
            </div>
          </div>
        ))}
        <Link href="/alugar" className="card border-dashed grid place-items-center min-h-52 text-center p-4">
          <div>
            <Plus size={18} className="mx-auto text-muted" />
            <p className="text-[12.5px] font-semibold mt-1">Alugar celular</p>
            <p className="text-[11px] text-muted">Mais um celular na nuvem</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
