"use client";

import { useCallback, useEffect, useState } from "react";
import { Gift, Store, Percent } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Item = { id: number; loja: string; produto: string; categoria: string; comissao_pct: number; preco_cents: number };

export default function Amostras() {
  const [itens, setItens] = useState<Item[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [apto, setApto] = useState(false);
  const [falta, setFalta] = useState(0);
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    const j = await fetch("/api/amostras").then((r) => r.json());
    setItens(j.itens || []); setPedidos(j.pedidos || []); setApto(!!j.apto); setFalta(j.falta_cents || 0);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function pedir(id: number) {
    const r = await fetch("/api/amostras", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amostraId: id }),
    });
    const j = await r.json();
    setMsg(r.ok ? `pedido feito · comissão ${j.comissao_pct}% · prazo ${j.prazo_dias} dias` : j.error);
    void carregar();
  }

  return (
    <div className="max-w-[1000px]">
      <PageHeader eyebrow="parcerias" title="Amostras grátis"
        sub="A loja envia o produto, você faz a LIVE e recebe de 12% a 20% de comissão." />

      <div className={`card p-3 mb-4 text-[12px] ${apto ? "border-good/40" : "border-warn/40"}`}>
        {apto ? "você está apto a pedir amostras" : `falta saldo para o mínimo de R$ 12,00 (faltam R$ ${(falta / 100).toFixed(2)})`}
      </div>

      {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}

      <div className="grid sm:grid-cols-2 gap-2.5">
        {itens.map((i) => (
          <div key={i.id} className="card p-3.5">
            <div className="flex items-center justify-between">
              <span className="chip text-accent2 border-accent2/30 bg-accent2/10">{i.categoria}</span>
              <span className="text-[11px] text-good flex items-center gap-1"><Percent size={11} /> {i.comissao_pct}%</span>
            </div>
            <p className="text-[13px] font-semibold mt-2">{i.produto}</p>
            <p className="text-[11px] text-muted flex items-center gap-1"><Store size={11} /> {i.loja} · R$ {(i.preco_cents / 100).toFixed(2)}</p>
            <button onClick={() => pedir(i.id)} className="btn btn-sm btn-outline mt-3 w-full">
              <Gift size={12} /> pedir amostra
            </button>
          </div>
        ))}
      </div>

      {pedidos.length > 0 && (
        <>
          <h2 className="text-[13px] font-bold mt-6 mb-2">meus pedidos</h2>
          <div className="card divide-y divide-line">
            {pedidos.map((p) => (
              <div key={p.id} className="p-3 text-[12px] flex justify-between">
                <span>{p.produto} · {p.loja}</span><span className="text-muted">{p.status}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
