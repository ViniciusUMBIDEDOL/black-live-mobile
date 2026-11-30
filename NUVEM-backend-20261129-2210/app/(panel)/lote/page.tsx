"use client";

import { useState } from "react";
import { Layers, Play, Square, Globe2, Package, Repeat, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const GRUPOS = [
  { id: 1, nome: "tienda", n: 3, vivos: 2, acao: "abrir LIVE nos 3" },
  { id: 2, nome: "reserva", n: 1, vivos: 0, acao: "aquecer com 3 apps" },
];

const ACOES = [
  { icon: Play, nome: "Abrir LIVE", desc: "inicia o vídeo em todos do grupo" },
  { icon: Square, nome: "Encerrar LIVE", desc: "para transmissão e volta ao repouso" },
  { icon: Package, nome: "Instalar app", desc: "distribui o pacote para o lote" },
  { icon: Globe2, nome: "Trocar proxy", desc: "aplica IP novo por país" },
  { icon: Repeat, nome: "Reiniciar", desc: "restart limpo em sequência" },
  { icon: Sparkles, nome: "Aquecer conta", desc: "roteiro de navegação de 20 min" },
];

export default function Lote() {
  const [passo, setPasso] = useState(1);
  const [alvo, setAlvo] = useState("tienda");
  const [acao, setAcao] = useState<string | null>(null);

  return (
    <div className="max-w-[1100px]">
      <PageHeader eyebrow="Operação" title="Lote"
        sub="Aplica a mesma ação em vários celulares de uma vez, com fila e log." />

      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted mb-4">
            <span className={passo >= 1 ? "text-accent" : ""}>1 alvo</span>
            <span className="h-px w-6 bg-line" />
            <span className={passo >= 2 ? "text-accent" : ""}>2 ação</span>
            <span className="h-px w-6 bg-line" />
            <span className={passo >= 3 ? "text-accent" : ""}>3 revisar</span>
          </div>

          {passo === 1 && (
            <div className="space-y-2">
              {GRUPOS.map((g) => (
                <button key={g.id} onClick={() => { setAlvo(g.nome); setPasso(2); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-line/70 bg-panel2/60 hover:border-accent/60 text-left">
                  <Layers size={16} className="text-accent2" />
                  <span className="flex-1">
                    <span className="block text-[13px] font-semibold">{g.nome}</span>
                    <span className="block text-[11px] text-muted">{g.n} celulares · {g.vivos} ao vivo</span>
                  </span>
                  <span className="text-[11px] text-muted">{g.acao}</span>
                </button>
              ))}
            </div>
          )}

          {passo === 2 && (
            <div className="grid sm:grid-cols-2 gap-2">
              {ACOES.map(({ icon: Icon, nome, desc }) => (
                <button key={nome} onClick={() => { setAcao(nome); setPasso(3); }}
                  className={`p-3 rounded-xl border text-left ${acao === nome ? "border-accent bg-accent/10" : "border-line/70 bg-panel2/60 hover:border-accent/50"}`}>
                  <Icon size={16} className="text-accent2" />
                  <p className="text-[13px] font-semibold mt-2">{nome}</p>
                  <p className="text-[11px] text-muted">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {passo === 3 && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-line bg-ink/60 text-[13px]">
                <p><span className="text-muted">alvo:</span> {alvo}</p>
                <p><span className="text-muted">ação:</span> {acao}</p>
                <p><span className="text-muted">concorrência:</span> 4 por vez</p>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-primary flex-1">Executar lote</button>
                <button className="btn btn-ghost" onClick={() => { setPasso(1); setAcao(null); }}>Recomeçar</button>
              </div>
            </div>
          )}
        </div>

        <aside className="card p-4 h-fit">
          <h2 className="text-[13px] font-semibold mb-2">Fila</h2>
          <p className="text-[12px] text-muted">Nenhum job. Monte um lote à esquerda para ver o andamento aqui, item por item.</p>
          <div className="mt-3 space-y-1.5 text-[11px] text-muted">
            <p className="flex justify-between"><span>concluídos</span><span>0</span></p>
            <p className="flex justify-between"><span>falhas</span><span>0</span></p>
            <p className="flex justify-between"><span>restantes</span><span>—</span></p>
          </div>
        </aside>
      </div>
    </div>
  );
}
