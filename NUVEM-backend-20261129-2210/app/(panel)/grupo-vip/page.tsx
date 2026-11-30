"use client";

import { useCallback, useEffect, useState } from "react";
import { Crown, Check, Loader2, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function GrupoVip() {
  const [dados, setDados] = useState<any>(null);

  const carregar = useCallback(async () => {
    setDados(await fetch("/api/grupo-vip").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  if (!dados) return <p className="text-sm text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> carregando…</p>;

  const faltaReais = Math.max(0, 2000 - (dados.gmv_cents || 0) / 100);

  return (
    <div className="max-w-[820px]">
      <PageHeader eyebrow="comunidade" title="Grupo VIP" sub="Comunidade de quem já vendeu R$ 2 mil" />

      <div className={`card p-5 ${dados.dentro ? "border-good/40" : "border-warn/30"}`}>
        <Crown size={20} className={dados.dentro ? "text-good" : "text-warn"} />
        <p className="text-[14px] font-semibold mt-2">
          {dados.dentro ? "Porta aberta: você está dentro" : `Faltam cerca de R$ ${faltaReais.toFixed(2).replace(".", ",")}`}
        </p>
        <p className="text-[11.5px] text-muted mt-1">
          ≈ R$ {((dados.gmv_cents || 0) / 100).toFixed(2).replace(".", ",")} de R$ 2.000,00 lidos pela Central da LIVE
        </p>
        <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent to-accent2" style={{ width: (dados.progresso_pct || 0) + "%" }} />
        </div>
        <p className="text-[11.5px] text-muted mt-2">LIVEs em {dados.dias ?? 0} de 3 dias diferentes</p>
        <p className="text-[11.5px] text-muted">Quando a porta abrir para você, ela aparece aberta aqui.</p>
      </div>

      <h3 className="font-semibold mt-5 mb-2">O que falta</h3>
      <ul className="card divide-y divide-line text-[12.5px]">
        {(dados.criterios || []).map((c: any) => (
          <li key={c.chave} className="p-3 flex items-start gap-2">
            {c.ok ? <Check size={14} className="text-good mt-0.5" /> : <X size={14} className="text-warn mt-0.5" />}
            <span className={c.ok ? "text-muted" : ""}>{c.texto}</span>
          </li>
        ))}
      </ul>

      <h3 className="font-semibold mt-5 mb-2">Como a porta abre</h3>
      <div className="grid sm:grid-cols-2 gap-2 text-[12px]">
        <div className="card p-3"><p className="font-semibold">LIVE com vídeo na câmera</p><p className="text-muted mt-1">Conta a LIVE em que o celular estava com vídeo tocando na Câmera. Lido pela Central da LIVE.</p></div>
        <div className="card p-3"><p className="font-semibold">R$ 2.000 vendidos</p><p className="text-muted mt-1">Vale o total vendido que a Central leu no fim de cada LIVE.</p></div>
        <div className="card p-3"><p className="font-semibold">Em 3 dias diferentes</p><p className="text-muted mt-1">As vendas precisam vir de LIVEs em pelo menos 3 dias diferentes.</p></div>
        <div className="card p-3"><p className="font-semibold">Plano ativo e Central ligada</p><p className="text-muted mt-1">O acesso fica aberto enquanto você tem plano pago ativo e a Central ligada.</p></div>
      </div>

      <h3 className="font-semibold mt-5 mb-2">O que tem lá dentro</h3>
      <p className="card p-3 text-[12.5px] text-muted">Uma conversa só, como no WhatsApp, com quem também já passou de R$ 2 mil em vendas.</p>
    </div>
  );
}
