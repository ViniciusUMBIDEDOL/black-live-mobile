"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus, Shield, Eye, Wrench, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Membro = { id: number; email: string; role: string; status: string };

const PAPEIS = [
  { valor: "owner", nome: "dono", icon: Shield, desc: "tudo, inclusive cobrança" },
  { valor: "operator", nome: "operador", icon: Wrench, desc: "opera celulares e lote" },
  { valor: "viewer", nome: "suporte", icon: Eye, desc: "vê telas, sem alterar" },
];
const ACOES = [["ver", "ver"], ["tocar", "tocar"], ["gerenciar", "gerenciar"]];

export default function Equipe() {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [papel, setPapel] = useState("operator");
  const [alvos, setAlvos] = useState<number[]>([]);
  const [acoes, setAcoes] = useState<string[]>(["ver"]);
  const [msg, setMsg] = useState("");
  const [hist, setHist] = useState<any[]>([]);

  const carregar = useCallback(async () => {
    const m = await fetch("/api/members").then((r) => r.json()).catch(() => ({ members: [] }));
    setMembros(m.members || []);
    const d = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(d.devices || []);
    const h = await fetch("/api/members?historico=1").then((r) => r.json()).catch(() => ({ eventos: [] }));
    setHist(h.eventos || []);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function convidar(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    const r = await fetch("/api/members", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role: papel, deviceIds: alvos, acoes }),
    });
    const j = await r.json();
    setMsg(r.ok ? "convite criado" : j.error);
    setEmail(""); setAlvos([]);
    await carregar();
  }

  async function remover(id: number) {
    await fetch("/api/members", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    await carregar();
  }

  return (
    <div className="max-w-[1050px]">
      <PageHeader eyebrow="acessos" title="Equipe"
        sub="Cada pessoa entra com a própria conta e só faz o que for marcado, aparelho por aparelho." />

      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] text-muted">Pessoas da equipe</span>
        <a href="#convidar" className="btn btn-sm btn-primary"><UserPlus size={12} /> Adicionar membro</a>
      </div>
      <div className="grid lg:grid-cols-[1fr_320px] gap-4" id="convidar">
        <section className="card p-4">
          <form onSubmit={convidar} className="flex flex-col sm:flex-row gap-2 mb-3">
            <input className="input" placeholder="e-mail da pessoa" value={email} onChange={(e) => setEmail(e.target.value)} />
            <select className="input sm:w-[150px]" value={papel} onChange={(e) => setPapel(e.target.value)}>
              {PAPEIS.map((p) => <option key={p.valor} value={p.valor}>{p.nome}</option>)}
            </select>
            <button className="btn btn-primary"><UserPlus size={14} /> convidar</button>
          </form>

          <div className="mb-3">
            <p className="text-[10.5px] uppercase tracking-wider text-muted">aparelhos liberados</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {devices.map((d) => (
                <button type="button" key={d.id}
                  onClick={() => setAlvos((s) => s.includes(d.id) ? s.filter((x) => x !== d.id) : [...s, d.id])}
                  className={`chip ${alvos.includes(d.id) ? "border-accent text-text" : "text-muted"}`}>{d.label}</button>
              ))}
              {devices.length === 0 && <p className="text-[11.5px] text-muted">sem aparelho</p>}
            </div>
          </div>

          <div>
            <p className="text-[10.5px] uppercase tracking-wider text-muted">ações</p>
            <div className="flex gap-1.5 mt-1.5">
              {ACOES.map(([v, l]) => (
                <button type="button" key={v}
                  onClick={() => setAcoes((s) => s.includes(v) ? s.filter((x) => x !== v) : [...s, v])}
                  className={`chip ${acoes.includes(v) ? "border-accent text-text" : "text-muted"}`}>{l}</button>
              ))}
            </div>
            <p className="text-[11px] text-muted mt-1.5">ver e tocar sempre andam juntos; gerenciar inclui instalar e excluir.</p>
          </div>

          {msg && <p className="text-[12px] text-warn mt-2">{msg}</p>}

          <h2 className="text-[13px] font-semibold mt-4">Pessoas da equipe</h2>
          <div className="divide-y divide-line/70 mt-2">
            {membros.length === 0 && (
              <div className="py-3">
                <p className="text-[12px] text-muted">Ninguém na sua equipe ainda.</p>
                <p className="text-[11.5px] text-muted mt-1">Adicione uma pessoa pelo e-mail da conta dela e escolha os celulares e o que ela pode fazer em cada um.</p>
              </div>
            )}
            {membros.map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-3">
                <span className="h-8 w-8 rounded-full bg-gradient-to-br from-accent2 to-accent grid place-items-center text-[11px] font-bold text-ink">
                  {m.email[0].toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold truncate">{m.email}</p>
                  <p className="text-[11px] text-muted">{m.role}</p>
                </div>
                <span className={`chip ${m.status === "active" ? "text-good border-good/30 bg-good/10" : "text-warn border-warn/30 bg-warn/10"}`}>
                  {m.status === "active" ? "ativo" : "convite"}
                </span>
                <button className="text-muted hover:text-bad" onClick={() => remover(m.id)}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <h2 className="text-[13px] font-semibold mt-5">Como funciona</h2>
          <p className="text-[11.5px] text-muted">Cada pessoa entra com o próprio e-mail e senha e só faz o que você permitir, aparelho por aparelho. O acesso termina junto com o plano.</p>

          <h2 className="text-[13px] font-semibold mt-5">Histórico da equipe</h2>
          <p className="text-[11.5px] text-muted">O que cada pessoa da equipe fez nos seus celulares nos últimos 90 dias.</p>
          <div className="divide-y divide-line/70 mt-2 text-[12px]">
            {hist.length === 0 && <p className="py-2 text-muted">Ninguém da equipe usou seus celulares ainda.</p>}
            {hist.map((h) => (
              <div key={h.id} className="py-2 flex justify-between gap-3">
                <span className="text-muted truncate">{h.detalhe}</span>
                <span className="text-muted shrink-0">{new Date(h.created_at).toLocaleDateString("pt-BR")}</span>
              </div>
            ))}
          </div>
        </section>

        <aside className="card p-4 h-fit">
          <h2 className="text-[13px] font-semibold mb-2">regras</h2>
          <h2 className="text-[13px] font-semibold mb-2">Celulares compartilhados com você</h2>
          <p className="text-[12px] text-muted mb-2">Outras contas autorizaram você a usar estes celulares. Você os abre em Celulares, na aba Autorizados.</p>
          <p className="text-[11.5px] text-muted mb-3">Nenhuma conta compartilhou um celular com você.</p>
          <a href="/celulares?aba=autorizados" className="btn btn-sm mb-2 inline-flex">Abrir em Autorizados</a>
          <ul className="space-y-2 text-[12px] text-muted">
            <li>até 10 pessoas por aparelho</li>
            <li>acesso termina junto com o plano</li>
            <li>tudo fica no histórico de 90 dias</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
