"use client";

import { useState } from "react";
import { BookOpen, ChevronRight, Headset, MessageSquare, PlayCircle, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { GUIAS } from "@/lib/guia-conteudo";

const CATEGORIAS = ["Todos os assuntos", "Resolver problemas", "Comece por aqui", "Vendas e alertas", "Android Nuvem", "Suporte"];

export default function Ajuda() {
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [aberto, setAberto] = useState<number | null>(null);

  const filtrados = GUIAS.filter((g) => (!cat || g.categoria === cat) && (g.titulo + g.corpo).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-[900px]">
      <PageHeader eyebrow="suporte" title="Como podemos ajudar?"
        sub="Guias curtos por assunto. Se não resolver, fale com o atendimento." />

      <div className="grid sm:grid-cols-2 gap-2 mb-4">
        <a href="mailto:contato@blacklive.app" className="card card-hover p-3 flex items-center gap-2 text-[13px]">
          <Headset size={15} className="text-accent2" /> Falar com atendente
        </a>
        <button onClick={() => setCat("Comece por aqui")} className="card card-hover p-3 flex items-center gap-2 text-[13px] text-left">
          <PlayCircle size={15} className="text-accent2" /> Começar do zero
        </button>
      </div>

      <div className="card p-3 mb-3">
        <p className="text-[13px] font-semibold">Usar o Android Nuvem</p>
        <p className="text-[11.5px] text-muted mt-1">Controlar o aparelho pelo navegador, colocar vídeo na câmera, usar proteções e acompanhar o aparelho. Tudo sem instalar nada.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-3 text-[12px]">
        <span className="chip"><BookOpen size={11} /> Manual · 21 guias</span>
        <span className="chip"><MessageSquare size={11} /> Tour do app</span>
        <span className="text-muted">Manual atualizado · revisado em 26/11/2026</span>
      </div>

      <div className="relative mb-3">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input pl-9" placeholder="Buscar no manual" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <button onClick={() => setCat("")} className={`chip ${!cat ? "border-accent text-text" : "text-muted"}`}>Todos os assuntos</button>
        {CATEGORIAS.slice(1).map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "border-accent text-text" : "text-muted"}`}>{c}</button>
        ))}
      </div>

      <div className="card divide-y divide-line">
        {filtrados.map((g) => (
          <div key={g.titulo}>
            <button onClick={() => setAberto(aberto === g.n ? null : g.n)} className="w-full p-3 flex items-center gap-3 text-left text-[12.5px]">
              <span className="text-[11px] text-muted w-5">{String(g.n).padStart(2, "0")}</span>
              <span className="flex-1">
                <span className="block text-[10.5px] uppercase tracking-wider text-muted">{g.categoria}</span>
                {g.titulo}
              </span>
              <ChevronRight size={13} className={`text-muted transition-transform ${aberto === g.n ? "rotate-90" : ""}`} />
            </button>
            {aberto === g.n && (
              <p className="px-11 pb-3 text-[12px] text-muted">
                {g.corpo}
              </p>
            )}
          </div>
        ))}
        {filtrados.length === 0 && <p className="p-4 text-[12px] text-muted">nada encontrado</p>}
      </div>
    </div>
  );
}
