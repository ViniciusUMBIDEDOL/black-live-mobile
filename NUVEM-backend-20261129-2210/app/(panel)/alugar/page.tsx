"use client";

import { useState } from "react";
import { Smartphone, Wallet, ShieldCheck, Zap } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const PLANOS = [
  { id: "mensal", nome: "Mensal", sub: "renova todo mês", preco: "US$ 49,99", un: "por celular" },
  { id: "90d", nome: "90 dias", sub: "economize 20%", preco: "US$ 119,98", un: "US$ 39,99/mês" },
  { id: "anual", nome: "Anual", sub: "mais escolhido", preco: "US$ 29,99", un: "por mês", destaque: true },
];

export default function Alugar() {
  const [qtd, setQtd] = useState(1);
  const [plano, setPlano] = useState("mensal");

  return (
    <div className="max-w-[980px]">
      <PageHeader eyebrow="Contratar" title="Alugar celular"
        sub="Escolha quantos e por quanto tempo. O valor sai do saldo, sem cartão mensal." />

      <div className="card p-5 mb-4">
        <label className="text-[12px] text-muted">Quantos celulares?</label>
        <div className="flex items-center gap-3 mt-2">
          <button className="btn btn-sm" onClick={() => setQtd(Math.max(1, qtd - 1))}>−</button>
          <span className="text-xl font-bold w-10 text-center">{qtd}</span>
          <button className="btn btn-sm" onClick={() => setQtd(Math.min(20, qtd + 1))}>+</button>
          <span className="text-[11px] text-muted ml-2">até 20 por compra</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {PLANOS.map((p) => (
          <button key={p.id} onClick={() => setPlano(p.id)}
            className={`card p-4 text-left ${plano === p.id ? "border-accent" : ""} ${p.destaque ? "bg-gradient-to-b from-accent/10 to-transparent" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">{p.nome}</span>
              {p.destaque && <span className="chip text-accent2 border-accent2/30 bg-accent2/10">top</span>}
            </div>
            <p className="text-[11px] text-muted">{p.sub}</p>
            <p className="text-lg font-bold mt-2">{p.preco}</p>
            <p className="text-[11px] text-muted">{p.un}</p>
          </button>
        ))}
      </div>

      <div className="card p-4 mt-4">
        <p className="text-[12px] font-semibold mb-2">Tudo incluso em cada celular</p>
        <ul className="grid sm:grid-cols-2 gap-1.5 text-[12px] text-muted">
          {[
            [ShieldCheck, "IP de São Paulo"],
            [Smartphone, "Android dedicado"],
            [Wallet, "HD virtual 20 GB"],
            [Zap, "root e troca de região"],
          ].map(([Icon, t]: any) => (
            <li key={t} className="flex items-center gap-2"><Icon size={13} className="text-good" /> {t}</li>
          ))}
        </ul>
        <button className="btn btn-primary w-full mt-4">Alugar {qtd} celular(es)</button>
      </div>
    </div>
  );
}
