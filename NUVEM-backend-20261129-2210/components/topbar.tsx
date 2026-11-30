"use client";

import { useEffect, useState } from "react";
import { Search, Bell, Plus, CircleDollarSign } from "lucide-react";

export function Topbar() {
  const [saldo, setSaldo] = useState<number | null>(null);
  const [nome, setNome] = useState("?");
  const [qtd, setQtd] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/me").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d) return;
      setSaldo(d.org.balance_cents);
      setNome(d.account.name);
    });
    fetch("/api/devices").then((r) => (r.ok ? r.json() : null)).then((d) => d && setQtd((d.devices || []).length));
  }, []);

  return (
    <header className="h-16 shrink-0 border-b border-line bg-panel/40 backdrop-blur-xl flex items-center gap-3 px-5">
      <div className="relative w-[320px] max-w-[40vw]">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input pl-9" placeholder="Buscar celular, etiqueta, app…" />
      </div>
      <div className="ml-auto flex items-center gap-2">
        {qtd !== null && <span className="chip text-good border-good/30 bg-good/10">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-good" /> {qtd} celular{qtd === 1 ? "" : "es"} na nuvem
        </span>}
        <span className="btn btn-sm btn-ghost">
          <CircleDollarSign size={14} />
          {saldo === null ? "—" : (saldo / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </span>
        <a href="/carteira" className="btn btn-sm btn-ghost text-accent2">+ Adicionar saldo</a>
        <button className="btn btn-sm btn-ghost"><Bell size={14} /></button>
        <a href="/alugar" className="btn btn-sm btn-primary"><Plus size={14} /> Novo celular</a>
        <span className="h-8 w-8 rounded-full bg-gradient-to-br from-accent2 to-accent grid place-items-center text-[11px] font-bold text-ink">
          {nome[0]?.toUpperCase()}
        </span>
      </div>
    </header>
  );
}
