"use client";

import { useCallback, useEffect, useState } from "react";
import { Radar, ShieldAlert, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function AntiRecon() {
  const [d, setD] = useState<any>(null);
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    setD(await fetch("/api/anti-recon").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function testar(rota: string) {
    const r = await fetch(rota, { redirect: "manual" });
    setMsg(`${rota} → ${r.status} ${r.headers.get("x-blm-block") ? "(bloqueado: " + r.headers.get("x-blm-block") + ")" : ""}`);
    await fetch("/api/anti-recon", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: "teste", detalhe: rota }),
    });
    void carregar();
  }

  return (
    <div className="max-w-[960px]">
      <PageHeader eyebrow="vigilância" title="Anti-recon"
        sub="Caminhos de scanner bloqueados, limite por IP, canário e cabeçalhos de trava." />

      <div className="grid sm:grid-cols-4 gap-2 mb-4">
        {[
          ["bloqueio de caminho", "403"],
          ["limite por IP", "300/min"],
          ["canário", "/__canary"],
          ["CSP e HSTS", "ativos"],
        ].map(([l, v]) => (
          <div key={l} className="card p-3">
            <p className="text-[10.5px] uppercase tracking-wider text-muted">{l}</p>
            <p className="text-[13px] font-semibold mt-1 flex items-center gap-1.5"><ShieldCheck size={13} className="text-good" /> {v}</p>
          </div>
        ))}
      </div>

      <div className="card p-3 mb-4">
        <p className="text-[12px] text-muted flex items-center gap-1.5"><Radar size={13} /> testar como um scanner</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {(d?.sondas || []).map((s: string) => (
            <button key={s} onClick={() => testar(s)} className="chip text-muted">{s}</button>
          ))}
        </div>
        {msg && <p className="text-[12px] text-warn mt-2">{msg}</p>}
      </div>

      <h2 className="text-[13px] font-bold mb-2 flex items-center gap-2"><ShieldAlert size={14} /> eventos (7 dias)</h2>
      <div className="card divide-y divide-line mb-4">
        {(d?.resumo || []).length === 0 && <p className="p-4 text-[12px] text-muted">nenhum evento</p>}
        {(d?.resumo || []).map((r: any) => (
          <div key={r.tipo} className="p-3 text-[12px] flex justify-between">
            <span>{r.tipo}</span><span className="text-muted">{r.n}× · {new Date(r.ultimo).toLocaleString("pt-BR")}</span>
          </div>
        ))}
      </div>

      <div className="card divide-y divide-line">
        {(d?.eventos || []).slice(0, 20).map((e: any) => (
          <div key={e.id} className="p-2.5 text-[11.5px] flex justify-between">
            <span className="text-muted">{e.tipo} · {e.detalhe}</span>
            <span className="text-muted">{new Date(e.created_at).toLocaleString("pt-BR")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
