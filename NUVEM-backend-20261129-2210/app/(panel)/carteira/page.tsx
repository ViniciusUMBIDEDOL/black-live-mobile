"use client";

import { useCallback, useEffect, useState } from "react";
import { Wallet, Plus, ArrowDownRight, ArrowUpRight, Receipt } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Entry = { id: number; kind: string; cents: number; note: string; created_at: number };

export default function Carteira() {
  const [saldo, setSaldo] = useState(0);
  const [ext, setExt] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [assinatura, setAssinatura] = useState<any>(null);
  const [aparelhos, setAparelhos] = useState<any[]>([]);

  const carregar = useCallback(async () => {
    const r = await fetch("/api/wallet");
    if (!r.ok) return;
    const d = await r.json();
    setSaldo(d.balance_cents);
    setExt(d.entries);
    const a = await fetch("/api/assinatura").then((r) => r.json()).catch(() => null);
    if (a) setAssinatura(a);
    const dv = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setAparelhos(dv.devices || []);
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  async function recarregar(cents: number) {
    setBusy(true);
    await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cents }) });
    await carregar();
    setBusy(false);
  }

  const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="max-w-[980px]">
      <PageHeader eyebrow="Financeiro" title="Saldo" sub="Pré-pago: cobre celular, proxy e renovação." />

      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <div className="card p-4 sm:col-span-2">
          <p className="text-[11px] uppercase tracking-wider text-muted">Saldo disponível</p>
          <p className="text-3xl font-bold mt-2">{brl(saldo)}</p>
          <div className="flex gap-2 mt-3">
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => recarregar(20000)}>
              <Plus size={13} /> + R$ 200
            </button>
            <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => recarregar(5000)}>+ R$ 50</button>
          </div>
        </div>
        <div className="card p-4">
          <p className="text-[11px] uppercase tracking-wider text-muted">Próxima cobrança</p>
          <p className="text-xl font-bold mt-2">R$ 79,80</p>
          <p className="text-[11px] text-muted mt-1">em 12 dias · 2 aparelhos + 1 proxy</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <section className="card p-4">
          <h2 className="text-[13px] font-semibold">Minha assinatura</h2>
          {assinatura?.assinaturas?.length > 0 ? (
            <>
              <p className="text-[12px] mt-1 text-muted">{assinatura.assinaturas[0].tipo} · {assinatura.assinaturas[0].label}</p>
              <p className="text-[11px] text-muted mt-1">vence em {assinatura.assinaturas[0].vence_em ? new Date(assinatura.assinaturas[0].vence_em).toLocaleDateString("pt-BR") : "—"} · pago com o saldo</p>
            </>
          ) : (
            <p className="text-[12px] mt-1 text-muted">Sem plano ativo. Renove para manter o aparelho ligado.</p>
          )}
          <a href="/assinatura" className="btn btn-sm mt-2 inline-flex">Ver assinatura</a>
        </section>

        <section className="card p-4">
          <h2 className="text-[13px] font-semibold">Seus celulares</h2>
          {aparelhos.length === 0 && <p className="text-[12px] text-muted mt-1">nenhum aparelho</p>}
          {aparelhos.slice(0, 4).map((d) => (
            <div key={d.id} className="text-[12px] mt-1.5 flex items-center justify-between">
              <span>{d.label}</span>
              <span className="text-[11px] text-muted">{d.status === "ativo" ? "pronto para usar" : d.status} · 🇧🇷 IP fixo</span>
            </div>
          ))}
          <a href="/celulares" className="btn btn-sm mt-2 inline-flex">Abrir meus celulares</a>
        </section>
      </div>

      <section className="card p-4 mb-4">
        <h2 className="text-[13px] font-semibold">Alugar celular</h2>
        <p className="text-[12px] text-muted mt-1">Com saldo na carteira, você aluga celulares com um clique e eles renovam com o saldo.</p>
        <a href="/alugar" className="btn btn-sm mt-2 inline-flex">Alugar celular</a>
      </section>

      <section className="card divide-y divide-line/70">
        <h2 className="p-4 text-[13px] font-semibold flex items-center gap-2"><Wallet size={14} /> Extrato</h2>
        {ext.length === 0 && <p className="p-4 text-[12px] text-muted">Sem movimentações.</p>}
        {ext.map((e) => (
          <div key={e.id} className="flex items-center gap-3 p-3.5">
            {e.cents > 0 ? <ArrowUpRight size={15} className="text-good" /> : <ArrowDownRight size={15} className="text-bad" />}
            <div className="flex-1">
              <p className="text-[13px] capitalize">{e.kind}</p>
              <p className="text-[11px] text-muted">{e.note} · {new Date(e.created_at).toLocaleDateString("pt-BR")}</p>
            </div>
            <span className={`text-[13px] font-semibold ${e.cents > 0 ? "text-good" : ""}`}>
              {e.cents > 0 ? "+" : "−"} {brl(Math.abs(e.cents))}
            </span>
          </div>
        ))}
        <div className="p-3"><button className="btn btn-sm btn-ghost"><Receipt size={13} /> Baixar faturas</button></div>
      </section>
    </div>
  );
}
