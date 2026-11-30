"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Filter, Layers, Plus, Search, Smartphone, Sparkles } from "lucide-react";

/** Faixa de contexto do alvo: alerta de vencimento, indicação, avisos e barra de filtros. */
export function FaixaContexto({ compacta = false }: { compacta?: boolean }) {
  const [dev, setDev] = useState<any>(null);

  useEffect(() => {
    fetch("/api/devices").then((r) => (r.ok ? r.json() : null)).then((d) => setDev((d?.devices || [])[0] || null));
  }, []);

  const dias = dev?.vence_em ? Math.max(0, Math.ceil((dev.vence_em - Date.now()) / 86_400_000)) : null;

  return (
    <div className="space-y-3 mb-4">
      {dev && (
        <div className="card p-2.5 flex items-center justify-between gap-3 border-warn/30 bg-warn/5">
          <p className="text-[12px] flex items-center gap-2">
            <Smartphone size={13} className="text-warn" />
            {dev.label} {dias !== null ? `Vence em ${dias} dias` : "para em 2 dias"}
          </p>
          <Link href="/assinatura" className="btn btn-sm btn-primary">Renovar agora</Link>
        </div>
      )}

      {!compacta && (
        <div className="grid md:grid-cols-2 gap-3">
          <div className="card p-3 bg-gradient-to-r from-[#1a1116] to-[#121014]">
            <span className="chip text-[10px] text-accent2 border-accent2/40">NOVO</span>
            <p className="text-[13px] font-semibold mt-1">Indique o Black Live Mobili e ganhe comissão</p>
            <p className="text-[11.5px] text-muted">Até 20% de comissão em cada pagamento dos seus indicados, por 24 meses.</p>
            <Link href="/afiliados" className="btn btn-sm btn-primary mt-2">Quero indicar</Link>
          </div>
          <div className="card p-3">
            <Sparkles size={14} className="text-accent2" />
            <p className="text-[13px] font-semibold mt-1">Ative os avisos de venda no seu celular</p>
            <p className="text-[11.5px] text-muted">Ligue em cerca de 1 minuto para acompanhar as vendas da sua LIVE.</p>
            <button className="btn btn-sm btn-primary mt-2">Ligar agora</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Pesquisar" />
        </div>
        <button className="btn btn-sm">Pesquisa em lote</button>
        <button className="btn btn-sm"><Filter size={12} /> Filtrar por estado</button>
        <button className="btn btn-sm"><Layers size={12} /> Operação em lote</button>
        <button className="btn btn-sm">Controle de grupo</button>
        <button className="btn btn-sm">Modo de visualização</button>
        <button className="btn btn-sm"><Plus size={12} /> Mais um celular na nuvem</button>
      </div>
    </div>
  );
}
