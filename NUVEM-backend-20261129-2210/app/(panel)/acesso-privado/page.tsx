"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Fingerprint, KeyRound, Loader2, LogOut, Mail, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Sessao = { id: number; ip: string | null; ua: string | null; criado_em: number; ultimo_em: number };

export default function AcessoPrivado() {
  const [cfg, setCfg] = useState<any>(null);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [tem2fa, setTem2fa] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");

  const carregar = () => {
    fetch("/api/acesso-privado").then((r) => r.json()).then((d) => {
      setCfg(d.cfg); setSessoes(d.sessoes ?? []); setTem2fa(!!d.tem2fa);
    }).catch(() => setErro("falhou ao carregar"));
  };
  useEffect(carregar, []);

  async function alternar(k: string, v: boolean) {
    if (!cfg) return;
    const novo = { ...cfg, [k]: v ? 1 : 0 };
    setCfg(novo);
    await fetch("/api/acesso-privado", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(novo) });
  }

  async function encerrar(id?: number) {
    if (id) await fetch(`/api/acesso-privado?id=${id}`, { method: "DELETE" });
    else {
      await Promise.all(sessoes.map((s) => fetch(`/api/acesso-privado?id=${s.id}`, { method: "DELETE" })));
      setMsg("todos os navegadores esquecidos");
    }
    carregar();
  }

  if (!cfg) return <p className="text-sm text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> carregando…</p>;

  return (
    <div className="max-w-[760px]">
      <PageHeader eyebrow="conta" title="Segurança da conta" sub="Chaves de acesso, verificação em duas etapas e navegadores lembrados." />
      {erro && <p className="text-xs text-bad mb-3">{erro}</p>}

      <section className="card p-4 mb-4">
        <h2 className="text-[13px] font-semibold flex items-center gap-2"><Fingerprint size={15} /> Chaves de acesso</h2>
        <p className="text-[12px] text-muted mt-1">Entre sem senha usando Face ID, Touch ID ou o desbloqueio do seu dispositivo.</p>
        <p className="text-[11.5px] text-muted mt-1">Entre de novo na sua conta para adicionar ou remover uma chave de acesso.</p>
      </section>

      <section className="card p-4 mb-4">
        <h2 className="text-[13px] font-semibold flex items-center gap-2"><ShieldCheck size={15} /> Verificação em duas etapas</h2>
        <p className="text-[12px] text-muted mt-1">Escolha como receber o código quando for preciso confirmar uma entrada.</p>
        <p className="text-[11.5px] text-muted mt-3">Você usa um código enviado ao seu e-mail.</p>

        <div className="border border-line rounded-lg p-3 mt-2">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold flex items-center gap-2"><Mail size={13} /> Código por e-mail</p>
            <span className="chip text-good border-good/30 bg-good/10 text-[10.5px]">Em uso</span>
          </div>
          <p className="text-[11.5px] text-muted mt-1">Enviamos um código de 6 números para o seu e-mail.</p>
        </div>

        <div className="border border-line rounded-lg p-3 mt-2">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold flex items-center gap-2"><KeyRound size={13} /> App autenticador</p>
            <span className={`chip text-[10.5px] ${tem2fa ? "text-good border-good/30 bg-good/10" : "text-muted"}`}>{tem2fa ? "Em uso" : "Desligado"}</span>
          </div>
          <p className="text-[11.5px] text-muted mt-1">Use o Google Authenticator, o Microsoft Authenticator ou outro app de códigos. O código muda a cada 30 segundos e funciona até sem internet.</p>
          <Link href="/seguranca" className="btn btn-sm mt-2">{tem2fa ? "Gerenciar app autenticador" : "Ativar app autenticador"}</Link>
        </div>

        <p className="text-[11px] text-muted mt-2">Para mudar, pedimos sua senha e o código atual. Depois, você entra de novo em todos os aparelhos.</p>

        <label className="flex items-center justify-between border-t border-line pt-2 mt-3 text-[12px]">
          Exigir código em aparelho ou IP novo
          <input type="checkbox" checked={!!cfg.exigir_2fa_novo_ip} onChange={(e) => alternar("exigir_2fa_novo_ip", e.target.checked)} className="accent-accent" />
        </label>
        <label className="flex items-center justify-between border-t border-line pt-2 mt-2 text-[12px]">
          Bloquear acesso de país estrangeiro
          <input type="checkbox" checked={!!cfg.bloquear_pais_estranho} onChange={(e) => alternar("bloquear_pais_estranho", e.target.checked)} className="accent-accent" />
        </label>
      </section>

      <section className="card p-4 mb-4">
        <h2 className="text-[13px] font-semibold">Navegadores lembrados</h2>
        <p className="text-[11.5px] text-muted mt-1">Depois de confirmar com um código, você pode entrar sem outro código neste navegador por 30 dias.</p>
        <div className="divide-y divide-line mt-2 text-[12px]">
          {sessoes.length === 0 && <p className="py-2 text-muted">nenhum navegador lembrado</p>}
          {sessoes.map((s, i) => (
            <div key={s.id} className="py-2 flex items-center justify-between gap-3">
              <div>
                <p>{i === 0 ? "Chrome · Este navegador" : s.ua?.slice(0, 60) || "navegador"}</p>
                <p className="text-[11px] text-muted">Válido até {new Date(s.ultimo_em + 30 * 86_400_000).toLocaleDateString("pt-BR")}</p>
              </div>
              <button onClick={() => encerrar(s.id)} className="text-muted text-[11.5px]">Esquecer</button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-3 text-[12px]">
          <button onClick={() => encerrar()} className="btn btn-sm">Esquecer todos</button>
          <button onClick={() => encerrar()} className="btn btn-sm border-bad/40 text-bad"><LogOut size={12} /> Sair de todos os aparelhos</button>
          <Link href="/painel" className="btn btn-sm">Voltar para o app</Link>
          <Link href="/ajuda" className="btn btn-sm">Fale conosco</Link>
        </div>
        {msg && <p className="text-[11.5px] text-warn mt-2">{msg}</p>}
      </section>

      <p className="text-[11px] text-muted">Não compartilhe senhas, chaves ou códigos. Nossa equipe nunca pede o código do seu app autenticador.</p>
    </div>
  );
}
