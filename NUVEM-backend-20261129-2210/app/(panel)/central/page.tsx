"use client";

import { useCallback, useEffect, useState } from "react";
import { Radio, Power, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function Central() {
  const [devices, setDevices] = useState<any[]>([]);
  const [central, setCentral] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const carregar = useCallback(async () => {
    const d = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(d.devices || []);
    const c = await fetch("/api/central").then((r) => r.json()).catch(() => ({ central: [] }));
    setCentral(c.central || []);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function alternar(deviceId: number, ativa: boolean) {
    setBusy(true); setMsg("");
    const r = await fetch("/api/central", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, acao: ativa ? "off" : "on" }),
    });
    const j = await r.json();
    setMsg(r.ok ? (ativa ? "desligada" : "ligada · R$ 60 por 30 dias") : j.error);
    await carregar(); setBusy(false);
  }

  const total = central.reduce((s, c) => ({ gmv: s.gmv + c.gmv_cents, esp: s.esp + c.espectadores, it: s.it + c.itens }), { gmv: 0, esp: 0, it: 0 });

  return (
    <div className="max-w-[1000px]">
      <PageHeader eyebrow="LIVE" title="Central da LIVE"
        sub="Responde o chat com IA, refixa o produto, avisa cada venda e encerra no tempo certo." />

      <div className="grid grid-cols-3 gap-3 mb-4">
        {[["GMV", `R$ ${(total.gmv / 100).toFixed(2)}`], ["itens", String(total.it)], ["espectadores", String(total.esp)]].map(([l, v]) => (
          <div key={l} className="card p-4">
            <p className="text-[11px] uppercase tracking-wider text-muted">{l}</p>
            <p className="text-xl font-bold mt-2">{v}</p>
          </div>
        ))}
      </div>

      <div className="card p-3 mb-4 flex items-start gap-2 text-[12px]">
        <ShieldCheck size={14} className="text-good mt-0.5" />
        <p className="text-muted">Proteções: encerra por tempo, por aviso de violação e por tela preta; resolve captcha.</p>
      </div>

      {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}

      <div className="card p-4 mb-4">
        <h2 className="text-[13px] font-semibold">Ativar a Central da LIVE</h2>
        <p className="text-[12px] text-muted mt-1">O Celular na Nuvem conecta na sua conta do TikTok e trabalha no Gerenciador de LIVE do TikTok Shop: responde perguntas com IA, fixa o produto, avisa cada venda, guarda os números da LIVE e encerra a LIVE na hora certa.</p>
        <p className="text-[12px] font-semibold mt-2">O que vem na Central da LIVE</p>
        <ul className="text-[12px] text-muted list-disc pl-5 mt-1 space-y-0.5">
          <li>Proteções da LIVE: encerra no tempo certo, com aviso de violação ou com tela preta.</li>
          <li>Respostas com IA nos comentários e o produto fixado sozinho.</li>
          <li>Painel de vendas do TikTok: cada venda e o GMV da LIVE.</li>
          <li>BÔNUS: IP fixo no seu celular.</li>
        </ul>
        <p className="text-[11.5px] text-muted mt-2">Disponível para o TikTok Shop. País do IP fixo: Brasil, escolhido na compra do celular.</p>
        <p className="text-[12px] text-muted mt-1">Automação na LIVE: responde o chat, refixa o produto e encerra no tempo certo. Aviso de cada venda no celular.</p>
        <div className="flex flex-wrap gap-2 mt-2 text-[11.5px]">
          <span className="chip text-accent2 border-accent2/30">Ativar · US$ 12,00 por 30 dias</span>
          <span className="chip text-good border-good/30">BÔNUS: IP fixo no seu celular</span>
          <span className="chip text-warn border-warn/30">Bloqueada se a tela ficar preta</span>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          <button className="btn btn-sm">Fixar o produto de novo</button>
          <button className="btn btn-sm">Repetir oferta relâmpago</button>
        </div>
        <p className="text-[11.5px] text-muted mt-2">Saldo da carteira: R$ 158,20</p>
        <p className="text-[11.5px] text-muted mt-2">Ative no seu celular, aparelho por aparelho. A cobrança sai do saldo da carteira a cada 30 dias e você pode desativar quando quiser: funciona até o fim do que foi pago.</p>
      </div>

      <div className="card divide-y divide-line">
        {devices.length === 0 && <p className="p-4 text-[12px] text-muted">alugue um aparelho</p>}
        {devices.map((d) => {
          const c = central.find((x) => x.device_id === d.id);
          return (
            <div key={d.id} className="p-3 flex items-center justify-between text-[12.5px]">
              <div>
                <p className="font-semibold">{d.label}</p>
                <p className="text-[11px] text-muted">
                  {c?.ativa ? `ligada até ${new Date(c.vence_em).toLocaleDateString("pt-BR")}` : "desligada"}
                </p>
              </div>
              <button onClick={() => alternar(d.id, !!c?.ativa)} disabled={busy}
                className={`btn btn-sm ${c?.ativa ? "border-bad/40 text-bad" : "btn-primary"}`}>
                {c?.ativa ? <><Power size={12} /> desligar</> : <><Radio size={12} /> ligar · R$ 60</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
