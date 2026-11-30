"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Radio, ArrowRight, Loader2, Check, Smartphone, MapPin, Play } from "lucide-react";

const PROVAS = [
  "Aparelho dedicado, não emulador compartilhado",
  "IP brasileiro incluído em cada celular",
  "Vídeo em loop com proteção de tela",
];

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-dvh grid place-items-center text-muted text-[13px]">carregando…</div>}>
    <Login />
  </Suspense>;
}

function Login() {
  const r = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("dvs@blacklive.app");
  const [senha, setSenha] = useState("BlackLive#2026");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErro("");
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: senha }),
    });
    setBusy(false);
    if (!res.ok) { setErro("E-mail ou senha não conferem."); return; }
    r.push(sp.get("next") || "/painel"); r.refresh();
  }

  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden lg:flex flex-col justify-between p-12 border-r border-line relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(700px_400px_at_15%_0%,rgba(59,130,246,.22),transparent_65%),radial-gradient(500px_300px_at_85%_90%,rgba(34,211,238,.15),transparent_60%)]" />

        <div className="relative flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent to-accent2 grid place-items-center">
            <Radio size={18} className="text-white" />
          </span>
          <span className="font-bold tracking-tight">BlackLiveMobili</span>
        </div>

        <div className="relative">
          <span className="chip text-accent2 border-accent2/30 bg-accent2/10 mb-5">operação de LIVE</span>
          <h1 className="text-4xl font-bold leading-[1.1] max-w-[16ch]">
            Seu celular de venda ligado 24 h, sem aparelho na mesa.
          </h1>
          <p className="text-[13.5px] text-muted mt-4 max-w-[42ch]">
            Alugue um Android na nuvem, suba o vídeo e entre ao vivo no TikTok Shop em menos de 10 minutos.
          </p>
          <ul className="mt-6 space-y-2">
            {PROVAS.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[12.5px]">
                <span className="h-4 w-4 rounded-full bg-good/15 grid place-items-center"><Check size={10} className="text-good" /></span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-3">
          <div className="h-32 w-[74px] rounded-[14px] border border-line bg-ink p-1.5 shadow-2xl">
            <div className="h-full rounded-[10px] bg-gradient-to-b from-panel2 to-ink border border-line/60 grid place-items-center">
              <Play size={16} className="text-accent2" />
            </div>
          </div>
          <div className="text-[11px] text-muted leading-relaxed">
            <p className="flex items-center gap-1"><Smartphone size={11} /> Pixel 9 · Android 15</p>
            <p className="flex items-center gap-1 mt-1"><MapPin size={11} /> BR · São Paulo</p>
            <p className="mt-1 text-good">transmitindo há 3 h</p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={entrar} className="w-full max-w-[360px]">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-accent2 grid place-items-center">
              <Radio size={16} className="text-white" />
            </span>
            <span className="font-bold">BlackLiveMobili</span>
          </div>

          <h2 className="text-xl font-bold">Entrar</h2>
          <p className="text-[12px] text-muted mt-1 mb-5">acesse o painel do seu workspace.</p>

          <div className="space-y-2.5">
            <input className="input" type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="input" type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            {erro && <p className="text-[12px] text-bad">{erro}</p>}
            <button className="btn btn-primary w-full h-10" disabled={busy}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <>Entrar <ArrowRight size={15} /></>}
            </button>
          </div>

          <div className="flex items-center gap-2 my-4 text-[11px] text-muted">
            <span className="h-px flex-1 bg-line" /> demonstração <span className="h-px flex-1 bg-line" />
          </div>
          <p className="text-[11px] text-muted">dvs@blacklive.app · BlackLive#2026</p>
        </form>
      </section>
    </div>
  );
}
