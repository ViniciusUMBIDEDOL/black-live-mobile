"use client";

import { useCallback, useEffect, useState } from "react";
import { Globe2, Plug, ShieldCheck, Loader2, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const PAISES = [
  { nome: "Brasil", iso: "BR", cidades: "São Paulo · Rio · Curitiba", disp: 42 },
  { nome: "Estados Unidos", iso: "US", cidades: "Miami · Newark", disp: 31 },
  { nome: "México", iso: "MX", cidades: "CDMX", disp: 12 },
  { nome: "Filipinas", iso: "PH", cidades: "Manila", disp: 9 },
  { nome: "Tailândia", iso: "TH", cidades: "Bangkok", disp: 7 },
  { nome: "Vietnã", iso: "VN", cidades: "Hanoi", disp: 5 },
];

export default function Proxy() {
  const [d, setD] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [dias, setDias] = useState(30);
  const [proprio, setProprio] = useState({ host: "", port: "1080", pais: "BR" });

  const carregar = useCallback(async () => {
    setD(await fetch("/api/proxy").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function comprar(pais: string) {
    setBusy(true); setMsg("");
    const r = await fetch("/api/proxy", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pais, dias }),
    });
    const j = await r.json();
    setMsg(r.ok ? `IP criado: ${j.host}:${j.porta} (${j.protocolo})` : j.error);
    await carregar(); setBusy(false);
  }

  async function usarProprio() {
    setBusy(true); setMsg("");
    const r = await fetch("/api/proxy", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proprio }),
    });
    const j = await r.json();
    setMsg(r.ok ? "proxy próprio cadastrado" : j.error);
    await carregar(); setBusy(false);
  }

  const plano = d?.planos?.find((p: any) => p.dias === dias) || d?.planos?.[0];

  return (
    <div className="max-w-[1100px]">
      <PageHeader eyebrow="rede" title="Proxy"
        sub="Todo aparelho já sai com IP de São Paulo. Outro país é IP residencial cobrado do saldo." />

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[13px] font-semibold">comprar IP</h2>
            <select className="input w-[130px]" value={dias} onChange={(e) => setDias(Number(e.target.value))}>
              {(d?.planos || []).map((p: any) => (
                <option key={p.dias} value={p.dias}>{p.dias} dias · R$ {(p.cents / 100).toFixed(2)}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {PAISES.map((p) => (
              <button key={p.iso} onClick={() => comprar(p.iso)} disabled={busy}
                className="p-3 rounded-xl border border-line/70 bg-panel2/60 hover:border-accent/60 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold">{p.nome}</span>
                  <span className="chip text-good border-good/30 bg-good/10">{p.disp}</span>
                </div>
                <p className="text-[11px] text-muted mt-1">{p.cidades}</p>
                <p className="text-[11px] text-accent2 mt-1 flex items-center gap-1">
                  {busy ? <Loader2 size={11} className="animate-spin" /> : <Plug size={11} />}
                  R$ {plano ? (plano.cents / 100).toFixed(2) : "—"} / {dias} dias
                </p>
              </button>
            ))}
          </div>

          <div className="border-t border-line/70 mt-3 pt-3">
            <p className="text-[11.5px] font-semibold flex items-center gap-1.5"><Plus size={12} /> usar meu proxy (SOCKS5/HTTP)</p>
            <div className="flex gap-2 mt-2">
              <input className="input" placeholder="host" value={proprio.host} onChange={(e) => setProprio({ ...proprio, host: e.target.value })} />
              <input className="input w-[90px]" placeholder="porta" value={proprio.port} onChange={(e) => setProprio({ ...proprio, port: e.target.value })} />
              <button onClick={usarProprio} disabled={!proprio.host || busy} className="btn btn-sm">salvar</button>
            </div>
          </div>
          {msg && <p className="text-[12px] text-warn mt-2">{msg}</p>}
          <p className="text-[11px] text-muted mt-3 flex items-center gap-1.5"><ShieldCheck size={13} className="text-good" /> saldo disponível: R$ {((d?.saldo_cents || 0) / 100).toFixed(2)}</p>
        </section>

        <section className="card p-4">
          <h2 className="text-[13px] font-semibold mb-3">seus IPs</h2>
          {(d?.proxies || []).length === 0 && <p className="text-[12px] text-muted">nenhum IP comprado</p>}
          <div className="space-y-2">
            {(d?.proxies || []).map((v: any) => (
              <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-line/70 bg-panel2/50">
                <Globe2 size={15} className="text-accent2" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-mono">{v.host || `${v.country}-${v.id}`}{v.port ? `:${v.port}` : ""}</p>
                  <p className="text-[11px] text-muted">{v.country} · {v.kind}{v.expires_at ? ` · vence ${new Date(v.expires_at).toLocaleDateString("pt-BR")}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-muted mt-3">{d?.aparelhos_com_ip_incluso ?? 0} aparelho(s) usando o IP incluso.</p>
        </section>
      </div>
    </div>
  );
}
