"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Smartphone, LogOut, KeyRound } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function Seguranca() {
  const [d, setD] = useState<any>(null);
  const [setup, setSetup] = useState<any>(null);
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState("");

  const carregar = useCallback(async () => {
    setD(await fetch("/api/seguranca").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function iniciar() {
    const r = await fetch("/api/seguranca", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "iniciar2fa" }),
    });
    setSetup(await r.json());
  }

  async function confirmar() {
    const r = await fetch("/api/seguranca", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao: "confirmar2fa", codigo }),
    });
    const j = await r.json();
    setMsg(r.ok ? "dois fatores ativado" : j.error);
    if (r.ok) { setSetup(null); setCodigo(""); void carregar(); }
  }

  async function sairDeTudo() {
    await fetch("/api/seguranca", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tudo: true }) });
    void carregar();
  }

  async function esquecer(id: number) {
    await fetch("/api/seguranca", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessaoId: id }) });
    void carregar();
  }

  return (
    <div className="max-w-[880px]">
      <PageHeader eyebrow="conta" title="Segurança"
        sub="Segurança da conta: dois fatores, chaves de acesso e saída de todos os aparelhos." />

      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <ShieldCheck size={15} className={d?.dois_fatores ? "text-good" : "text-muted"} />
            Chaves de acesso e app autenticador
          </div>
          <span className={`chip ${d?.dois_fatores ? "text-good border-good/30 bg-good/10" : "text-muted"}`}>
            {d?.dois_fatores ? "ativo" : "desligado"}
          </span>
        </div>

        {!d?.dois_fatores && !setup && (
          <>
            <p className="text-[11.5px] text-muted mt-2">Você usa um código enviado ao seu e-mail ou um app autenticador.</p>
            <button onClick={iniciar} className="btn btn-primary btn-sm mt-2"><KeyRound size={12} /> ativar app autenticador</button>
          </>
        )}

        {setup && (
          <div className="mt-3 text-[12px] space-y-2">
            <p className="text-muted">segredo (adicione no app):</p>
            <code className="block p-2 rounded bg-ink border border-line break-all">{setup.segredo}</code>
            <p className="text-muted break-all text-[11px]">{setup.otpauth}</p>
            <p className="text-[11px] text-muted">Válido até {new Date(Date.now() + 1000 * 60 * 10).toLocaleString("pt-BR")}</p>
            <div className="flex gap-2">
              <input className="input w-[140px]" placeholder="código de 6" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
              <button onClick={confirmar} className="btn btn-sm btn-primary">confirmar</button>
            </div>
          </div>
        )}
        {msg && <p className="text-[12px] text-warn mt-2">{msg}</p>}
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[13px] font-semibold">Aparelhos em uso</h2>
          <button onClick={sairDeTudo} className="btn btn-sm border-bad/40 text-bad"><LogOut size={12} /> Sair de todos os aparelhos</button>
        </div>
        {(d?.sessoes || []).length === 0 && <p className="text-[12px] text-muted">nenhuma sessão</p>}
        {(d?.sessoes || []).map((s: any) => (
          <div key={s.id} className="flex items-center justify-between py-2 border-t border-line/60 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <Smartphone size={13} className="text-muted" />
              <span className="truncate">{s.ua?.includes("Chrome") ? "Chrome · " : ""}{s.ua?.slice(0, 60) || "navegador"} <b className="text-good text-[10.5px]">Em uso</b></span>
            </div>
            <button onClick={() => esquecer(s.id)} className="text-muted text-[11.5px]">esquecer</button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-3 text-[12px]">
        <button onClick={sairDeTudo} className="btn btn-sm">Esquecer todos</button>
        <a href="/painel" className="btn btn-sm">Voltar para o app</a>
        <a href="/ajuda" className="btn btn-sm">Fale conosco</a>
      </div>
    </div>
  );
}
