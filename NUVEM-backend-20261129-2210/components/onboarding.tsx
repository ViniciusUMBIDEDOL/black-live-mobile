import Link from "next/link";
import { Rocket, Bell, Music2, Camera, ShieldCheck, ArrowRight } from "lucide-react";

const PASSOS = [
  { icon: Rocket, t: "Alugue seu celular", d: "escolha modelo e região" },
  { icon: Bell, t: "Ligue os avisos de venda", d: "1 minuto, sem app extra" },
  { icon: Music2, t: "Conecte o TikTok", d: "login na conta do shop" },
  { icon: Camera, t: "Vídeo na câmera", d: "suba o vídeo da live" },
  { icon: ShieldCheck, t: "Proteções e ao vivo", d: "loop, corte e reinício" },
];

export function Onboarding() {
  return (
    <section className="card p-4 mb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-semibold">Sua primeira LIVE em 5 passos</h2>
        <span className="chip text-muted">0/5</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-ink overflow-hidden">
        <div className="h-full w-[6%] bg-gradient-to-r from-accent to-accent2" />
      </div>
      <ol className="mt-3 grid sm:grid-cols-5 gap-2">
        {PASSOS.map(({ icon: Icon, t, d }, i) => (
          <li key={t} className={`p-2.5 rounded-lg border ${i === 0 ? "border-accent/60 bg-accent/10" : "border-line/70"}`}>
            <Icon size={14} className={i === 0 ? "text-accent2" : "text-muted"} />
            <p className="text-[11.5px] font-medium mt-1.5 leading-tight">{t}</p>
            <p className="text-[10px] text-muted">{d}</p>
          </li>
        ))}
      </ol>
      <Link href="/alugar" className="btn btn-sm btn-primary mt-3">Fazer o passo 1 <ArrowRight size={12} /></Link>
    </section>
  );
}
