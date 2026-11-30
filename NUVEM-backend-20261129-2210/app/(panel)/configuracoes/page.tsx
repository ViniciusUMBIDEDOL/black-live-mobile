"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Prefs = {
  tema: string; idioma: string; densidade: string; fuso: string;
  aviso_venda: number; aviso_vencimento: number; aviso_seguranca: number;
};

export default function Configuracoes() {
  const [p, setP] = useState<Prefs | null>(null);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch("/api/configuracoes").then((r) => r.json()).then((d) => setP(d.prefs)).catch(() => setErro("falhou ao carregar"));
  }, []);

  async function salvar(novo: Prefs) {
    setP(novo); setSalvo(false);
    const r = await fetch("/api/configuracoes", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(novo) });
    if (r.ok) { setSalvo(true); setTimeout(() => setSalvo(false), 2500); } else setErro("não salvou");
  }

  if (!p) return <p className="text-sm text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> carregando…</p>;
  const set = (k: keyof Prefs, v: any) => salvar({ ...p, [k]: v });

  return (
    <>
      <PageHeader title="Configurações" sub="Preferências desta conta. Aplicam a todos os membros." action={salvo ? <span className="text-xs text-good flex items-center gap-1"><Check size={13} /> salvo</span> : undefined} />
      {erro && <p className="text-xs text-bad mb-3">{erro}</p>}

      <div className="grid md:grid-cols-2 gap-4 max-w-3xl">
        <section className="card p-5">
          <h3 className="font-semibold mb-1 flex items-center gap-2"><SlidersHorizontal size={15} /> Aparência</h3>
          <p className="text-[11px] text-muted">Acompanhar o aparelho</p>
          <p className="text-xs text-muted mb-4">Escolha como o Black Live Mobili aparece neste aparelho.</p>
          <label className="text-xs text-muted">Tema</label>
          <div className="flex gap-2 mt-1 mb-4">
            {["Claro", "Escuro"].map((t) => (
              <button key={t} onClick={() => set("tema", t.toLowerCase())} className={`btn text-xs ${p.tema === t.toLowerCase() ? "btn-primary" : ""}`}>{t}</button>
            ))}
          </div>
          <label className="text-xs text-muted">Densidade</label>
          <div className="flex gap-2 mt-1">
            {["confortavel", "compacta"].map((dd) => (
              <button key={dd} onClick={() => set("densidade", dd)} className={`btn text-xs ${p.densidade === dd ? "btn-primary" : ""}`}>{dd}</button>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h3 className="font-semibold mb-1">Idioma e fuso</h3>
          <p className="text-xs text-muted mb-4">Formato de data e horário.</p>
          <label className="text-xs text-muted">Idioma</label>
          <select value={p.idioma} onChange={(e) => set("idioma", e.target.value)} className="input mt-1 mb-4">
            <option value="pt">Português (Brasil)</option>
            <option value="th">ไทย</option>
            <option value="ms">Bahasa Melayu</option>
            <option value="vi">Tiếng Việt</option>
            <option value="fil">Filipino</option>
            <option value="en">English (Philippines)</option>
          </select>
          <p className="text-[10.5px] text-muted mb-3">O idioma vale para o aplicativo neste aparelho e para os próximos e-mails da conta. Moeda, país, fuso e recibos continuam iguais. Algumas mensagens do servidor continuam em português.</p>
          <label className="text-xs text-muted">Fuso</label>
          <select value={p.fuso} onChange={(e) => set("fuso", e.target.value)} className="input mt-1">
            {["America/Sao_Paulo", "America/Manaus", "America/Fortaleza", "America/New_York", "Europe/Lisbon"].map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </section>

        <section className="card p-5">
          <h3 className="font-semibold mb-1">E-mails que eu recebo</h3>
          <p className="text-xs text-muted mb-3">Recibo, vencimento e segurança sempre chegam.</p>
          {[["aviso_venda", "Novidades e vendas"], ["aviso_vencimento", "Vencimento e renovação"], ["aviso_seguranca", "Novo acesso e senha"]].map(([k, txt]) => (
            <label key={k} className="flex items-center justify-between border-t border-line py-2 text-sm">
              {txt}
              <input type="checkbox" checked={!!(p as any)[k]} onChange={(e) => set(k as keyof Prefs, e.target.checked ? 1 : 0)} className="accent-accent" />
            </label>
          ))}
        </section>

        <section className="card p-5">
          <h3 className="font-semibold mb-1">Configurar notificações</h3>
          <p className="text-xs text-muted mb-3">Permissão e teste neste aparelho.</p>
          <button onClick={async () => { const r = await Notification.requestPermission(); setErro(r === "granted" ? "" : "permissão negada no navegador"); }} className="btn text-xs w-full">Permitir notificações</button>
          <button onClick={() => new Notification("Black Live Mobili", { body: "Teste de aviso de venda funcionando." })} className="btn text-xs w-full mt-2">Enviar teste</button>
        </section>

        <section className="card p-5 md:col-span-2">
          <h3 className="font-semibold mb-1">Detalhes para o suporte</h3>
          <p className="text-xs text-muted mb-3">Copie e cole no atendimento quando abrir um caso.</p>
          <textarea readOnly rows={3} className="input text-[11.5px]" value={`conta: dvs@blacklive.app · fuso: ${p.fuso} · idioma: ${p.idioma} · build: ${typeof window !== "undefined" ? navigator.userAgent.slice(0, 90) : ""}`} />
        </section>

        <section className="card p-5 md:col-span-2">
          <h3 className="font-semibold mb-1">Avisos</h3>
          <p className="text-xs text-muted mb-3">Escolha o que chega no sininho e no push.</p>
          {[["aviso_venda", "Venda e live"], ["aviso_vencimento", "Aparelho perto de vencer"], ["aviso_seguranca", "Novo acesso e senha"]].map(([k, txt]) => (
            <label key={k} className="flex items-center justify-between py-2 border-t border-line text-sm">
              {txt}
              <input type="checkbox" checked={!!(p as any)[k]} onChange={(e) => set(k as keyof Prefs, e.target.checked ? 1 : 0)} className="accent-accent" />
            </label>
          ))}
        </section>
      </div>
    </>
  );
}
