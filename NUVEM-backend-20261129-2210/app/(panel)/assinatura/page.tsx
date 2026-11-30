"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, CalendarClock } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function Assinatura() {
  const [d, setD] = useState<any>(null);
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    setD(await fetch("/api/assinatura").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function renovar(deviceId: number) {
    const r = await fetch("/api/assinatura", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, tipo: "mensal" }),
    });
    const j = await r.json();
    setMsg(r.ok ? "renovado por 30 dias" : `${j.error}${j.falta_cents ? ` (faltam R$ ${(j.falta_cents / 100).toFixed(2)})` : ""}`);
    void carregar();
  }

  return (
    <div className="max-w-[900px]">
      <PageHeader eyebrow="conta" title="Assinatura"
        sub="Planos por aparelho, cobrados do saldo. Sem fidelidade." />

      <div className="card p-4 mb-4 text-[12.5px]">
        saldo: <b>R$ {((d?.saldo_cents || 0) / 100).toFixed(2)}</b> ·
        <Link href="/carteira" className="text-accent2 ml-1">adicionar</Link>
      </div>

      {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}

      <div className="card divide-y divide-line">
        {(d?.assinaturas || []).length === 0 && <p className="p-4 text-[12px] text-muted">nenhuma assinatura</p>}
        {(d?.assinaturas || []).map((a: any) => (
          <div key={a.id} className="p-3 flex items-center justify-between text-[12.5px]">
            <div>
              <p className="font-semibold">{a.label}</p>
              <p className="text-[11px] text-muted flex items-center gap-1">
                <CalendarClock size={11} /> vence {new Date(a.vence_em).toLocaleDateString("pt-BR")} · R$ {(a.cents / 100).toFixed(2)}
              </p>
            </div>
            <button onClick={() => renovar(a.device_id)} className="btn btn-sm btn-primary">renovar 30 dias</button>
          </div>
        ))}
      </div>

      <div className="card p-4 mt-4 flex items-start gap-2 text-[12px] text-muted">
        <ShieldCheck size={14} className="text-good mt-0.5" />
        <p>O aparelho continua ligado 24 h enquanto o plano estiver ativo. Cancelar não devolve o período já pago.</p>
      </div>
    </div>
  );
}
