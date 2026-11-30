"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Smartphone, Film, Bot, Package, Globe2, Gift,
  Languages, Radio, Crown, Wallet, KeyRound, Users, HelpCircle, Settings, Link2 as LinkIcon,
  ShieldCheck, UserRound, Radar, Lock as LockIcon,
} from "lucide-react";

type Item = { href: string; label: string; icon: typeof LayoutDashboard; badge?: string };

const GRUPOS: { titulo: string; itens: Item[] }[] = [
  { titulo: "Operação", itens: [
    { href: "/painel", label: "Visão geral", icon: LayoutDashboard },
    { href: "/celulares", label: "Celulares", icon: Smartphone },
    { href: "/videos", label: "Vídeos e imagens", icon: Film },
    { href: "/tarefas", label: "Tarefas automáticas", icon: Bot },
    { href: "/apps", label: "Aplicativos", icon: Package },
    { href: "/proxy", label: "Proxy", icon: Globe2 },
    { href: "/amostras", label: "Amostras grátis", icon: Gift },
  ]},
  { titulo: "Ferramentas", itens: [
    { href: "/traducao", label: "Tradução de vídeo", icon: Languages },
    { href: "/central", label: "Central da LIVE", icon: Radio },
  ]},
  { titulo: "Comunidade", itens: [
    { href: "/grupo-vip", label: "Grupo VIP", icon: Crown, badge: "NOVO" },
  ]},
  { titulo: "Conta", itens: [
    { href: "/carteira", label: "Saldo", icon: Wallet },
    { href: "/alugar", label: "Alugar celular", icon: KeyRound },
    { href: "/afiliados", label: "Afiliados", icon: Users },
    { href: "/equipe", label: "Equipe", icon: Users },
    { href: "/links", label: "Links públicos", icon: LinkIcon },
    { href: "/ajuda", label: "Ajuda", icon: HelpCircle },
    { href: "/assinatura", label: "Assinatura", icon: Wallet },
    { href: "/seguranca", label: "Segurança", icon: ShieldCheck },
    { href: "/conta", label: "Minha conta", icon: UserRound },
    { href: "/tokens", label: "API e tokens", icon: KeyRound },
    { href: "/anti-recon", label: "Anti-recon", icon: Radar },
    { href: "/configuracoes", label: "Configurações", icon: Settings },
    { href: "/acesso-privado", label: "Acesso privado", icon: LockIcon },
  ]},
];

const COR: Record<string, string> = {
  "Operação": "text-[#60a5fa]",
  "Ferramentas": "text-[#22d3ee]",
  "Comunidade": "text-[#fbbf24]",
  "Conta": "text-[#a78bfa]",
};

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-[250px] shrink-0 border-r border-line bg-panel/60 backdrop-blur-xl flex flex-col">
      <Link href="/painel" className="px-4 h-16 flex items-center gap-2.5 border-b border-line hover:bg-white/5 transition-colors">
        <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-accent2 grid place-items-center">
          <Radio size={17} className="text-white" />
        </span>
        <div className="leading-none">
          <p className="text-[13px] font-bold tracking-tight">BlackLiveMobili</p>
          <p className="text-[10px] text-muted mt-1">cloud phone · tiktok shop</p>
        </div>
      </Link>

      <nav className="flex-1 min-h-0 overflow-y-auto scrollbar p-2.5 space-y-3">
        {GRUPOS.map((g) => (
          <div key={g.titulo}>
            <p className={`px-3 pb-1 text-[10px] uppercase tracking-[.14em] ${COR[g.titulo] || "text-muted"} opacity-70`}>{g.titulo}</p>
            {g.itens.map(({ href, label, icon: Icon, badge }) => {
              const active = path === href || path.startsWith(href + "/");
              return (
                <Link key={href} href={href}
                  className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-[12.5px] transition-colors ${
                    active ? "bg-accent/15 text-white border border-accent/30" : "text-muted hover:text-text hover:bg-white/5 border border-transparent"
                  }`}>
                  <Icon size={15} className={active ? "text-accent2" : COR[g.titulo]} />
                  <span className="flex-1">{label}</span>
                  {badge && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-bad/20 text-bad">{badge}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-2.5 border-t border-line space-y-1.5">
        <button className="w-full btn btn-sm">Instalar no celular</button>
        <Link href="/config" className="flex items-center gap-2 h-8 px-3 rounded-lg text-[12px] text-muted hover:text-text hover:bg-white/5">
          <Settings size={14} /> Configurações
        </Link>
        <Link href="/login" className="block text-[11px] text-muted px-3 pb-1">Sair da conta</Link>
      </div>
    </aside>
  );
}
