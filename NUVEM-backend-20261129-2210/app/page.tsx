import Link from "next/link";
import { Reveal } from "@/components/reveal";
import {
  Radio, Play, ShieldCheck, MapPin, Clock, Smartphone, Camera, Layers,
  Users, Zap, Check, ArrowRight, Globe2, HardDrive, Lock, Grid3x3,
  Package, Languages, Wifi, CreditCard, Timer, Download, Star, Quote,
  TrendingUp, Bell, Monitor,
} from "lucide-react";

const NAV = [
  ["#para-quem", "Para quem é"],
  ["#painel", "O painel"],
  ["#precos", "Preços"],
  ["#comparativo", "Comparativo"],
  ["#faq", "Dúvidas"],
];

const PROVAS: [typeof CreditCard, string][] = [
  [CreditCard, "Sem cartão para testar"],
  [Timer, "Pronto em minutos"],
  [Lock, "Sem fidelidade"],
  [Download, "Nada para instalar"],
];

const NUMEROS = [
  ["30", "países de região"],
  ["16", "celulares por grupo"],
  ["20 GB", "HD virtual incluso"],
  ["24 h", "no ar, sem contar minuto"],
];

const PERSONAS = [
  ["LIVE no TikTok Shop", "Vídeo na câmera, proteções ligadas e aviso de venda na sua mão."],
  ["Loja com vários vendedores", "Uma pessoa por aparelho, equipe inteira no mesmo painel."],
  ["App da sua loja", "App aberto num aparelho que não sai do lugar e não descarrega."],
  ["Frente de conteúdo", "Um celular por frente, com a biblioteca de vídeos à mão."],
  ["Teste e treino", "Android de verdade para testar app ou treinar alguém."],
];

const BLOCOS = [
  {
    eyebrow: "live", h: "A sua live com proteções, avisos e relatório de cada celular.",
    d: "Vídeo na câmera, alerta de congelamento, corte por tempo e aviso de venda no seu celular. A LIVE roda sozinha; você entra quando quiser.",
    bullets: ["vídeo entra como câmera do TikTok", "reinício automático se congelar", "aviso de venda em 1 minuto"],
    mock: "live" as const,
  },
  {
    eyebrow: "equipe", h: "Cada cliente no seu celular. A equipe toda no mesmo painel.",
    d: "Uma pessoa por aparelho, permissão por celular e por ação, histórico dos últimos 90 dias. Ninguém mexe no que não é dela.",
    bullets: ["convite por e-mail", "permissão granular", "log de tudo que rodou"],
    mock: "team" as const,
  },
  {
    eyebrow: "escala", h: "Controle de grupo: faça em um, repete em até 16.",
    d: "Instale, reinicie, troque proxy e mude região em lote, com fila e log do que falhou. A operação cresce sem crescer o trabalho.",
    bullets: ["fila com retry", "log por aparelho", "região em 30 países"],
    mock: "batch" as const,
  },
];

const RECURSOS = [
  { icon: Camera, t: "Vídeo na câmera", d: "Entra como câmera ao vivo, não como espelho." },
  { icon: Grid3x3, t: "Controle de grupo", d: "Comando em um, repetido em 16." },
  { icon: Globe2, t: "Região em 30 países", d: "Idioma, fuso e GPS sem sair da conta." },
  { icon: Users, t: "Equipe e acessos", d: "Permissão por aparelho e por ação." },
  { icon: Package, t: "Instale com um toque", d: "Loja com TikTok, Shopee, CapCut." },
  { icon: Zap, t: "Modelos de automação", d: "Aquecimento, login e publicação." },
  { icon: HardDrive, t: "HD virtual 20 GB", d: "Espaço para gravar e editar." },
  { icon: Wifi, t: "IP de São Paulo", d: "Incluso, sem cobrança extra." },
  { icon: ShieldCheck, t: "Proteção de LIVE", d: "Congelou? reinicia. Passou do tempo? encerra." },
  { icon: Languages, t: "Tradução de vídeo", d: "Seis idiomas para vender fora." },
  { icon: Bell, t: "Avisos no seu celular", d: "Notificação de venda e de queda." },
  { icon: Monitor, t: "Painel no bolso", d: "Assiste e comanda de qualquer lugar." },
];

const COMPARA = [
  ["Aparelho dedicado por cliente", "sim", "não"],
  ["Vídeo na câmera", "sim", "espelho de tela"],
  ["IP brasileiro", "incluso", "cobrado à parte"],
  ["Proteção contra congelamento", "sim", "não"],
  ["Equipe com permissão", "sim", "limitada"],
  ["Suporte em português", "sim", "parcial"],
];

const PLANOS = [
  { nome: "Mensal", preco: "49,99", un: "por celular/mês", sub: "cancela quando quiser", nota: "mês a mês" },
  { nome: "90 dias", preco: "39,99", un: "por celular/mês", sub: "economize 20%", nota: "R$ 119,98 a cada 90 dias", destaque: true },
  { nome: "Anual", preco: "29,99", un: "por celular/mês", sub: "melhor preço", nota: "R$ 359,88 por ano" },
];

const DEPOIMENTOS = [
  { n: "Rafael M.", c: "loja de acessórios", t: "Troquei três celulares na mesa por seis na nuvem. A LIVE não cai mais.", r: 5 },
  { n: "Bianca S.", c: "operação de lives", t: "O aviso de venda no meu celular mudou o jogo. Respondo em segundos.", r: 5 },
  { n: "Diego A.", c: "agência", t: "Dezesseis aparelhos num grupo. O lote faz em 4 minutos o que era tarde inteira.", r: 5 },
];

const FAQ = [
  ["É emulador?", "Não. Cada celular é uma instância Android dedicada, com fingerprint de aparelho real e IP próprio."],
  ["Preciso deixar computador ligado?", "Não. O aparelho vive na nuvem e você comanda pelo navegador ou celular."],
  ["O TikTok entende como LIVE?", "O vídeo é injetado na câmera do aparelho, então sai como câmera ao vivo, não como tela espelhada."],
  ["Quanto tempo para começar?", "Alugar, subir o vídeo e entrar ao vivo leva menos de 10 minutos."],
  ["Tem fidelidade?", "Nenhuma. Pré-pago, renovação opcional e cancelamento em um clique."],
  ["O IP vem com o celular?", "Sim. Todo aparelho nasce com IP de São Paulo incluso; outros países saem do catálogo de proxy."],
  ["Posso testar antes?", "Sim. Amostra gratuita de 15 minutos, sem cartão e com reset automático."],
  ["Serve para outros apps?", "Serve: Shopee, Mercado Livre, Instagram e qualquer app Android instalável."],
];

function MockLive() {
  return (
    <div className="mock">
      <div className="mock-bar"><span className="mock-dot" /><span className="mock-dot" /><span className="mock-dot" /><span className="mock-url">loja-01 · live</span></div>
      <div className="mock-live-body">
        <div className="mock-live-screen">
          <span className="mock-badge"><span className="live-dot h-1.5 w-1.5 rounded-full bg-white" /> ao vivo</span>
          <Play size={26} className="text-white/90" />
          <div className="mock-buy"><b>Relógio S9</b><span>R$ 89,90</span></div>
        </div>
        <div className="mock-live-side">
          {([["loop ativo", Check], ["congelamento", ShieldCheck], ["corte 2 h", Clock], ["aviso venda", Bell]] as any[]).map(([t, I]) => (
            <div key={t} className="mock-row"><I size={12} className="text-good" /><span>{t}</span><em>on</em></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MockTeam() {
  return (
    <div className="mock">
      <div className="mock-bar"><span className="mock-dot" /><span className="mock-dot" /><span className="mock-dot" /><span className="mock-url">equipe · permissões</span></div>
      <div className="mock-main">
        {[["Bruna", "loja-01 · loja-02", "operador"], ["Caio", "backup-01", "suporte"], ["Ana", "loja-03", "operador"]].map(([n, d, r]) => (
          <div key={n} className="mock-person">
            <span className="mock-avatar">{n[0]}</span>
            <div><b>{n}</b><em>{d}</em></div>
            <span className="mock-role">{r}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MockBatch() {
  return (
    <div className="mock">
      <div className="mock-bar"><span className="mock-dot" /><span className="mock-dot" /><span className="mock-dot" /><span className="mock-url">lote · fila</span></div>
      <div className="mock-main">
        <div className="mock-progress"><span style={{ width: "62%" }} /></div>
        <div className="mock-queue">
          {[["loja-01", "ok"], ["loja-02", "ok"], ["loja-03", "rodando"], ["backup-01", "fila"]].map(([d, s]) => (
            <div key={d} className="mock-q"><span>{d}</span><em className={s}>{s}</em></div>
          ))}
        </div>
      </div>
    </div>
  );
}

const MOCKS = { live: MockLive, team: MockTeam, batch: MockBatch };

export default function Landing() {
  return (
    <div className="land">
      <aside className="bf-ribbon"><p>Semana de lançamento: plano anual com 40% OFF até 30/11</p></aside>

      <header className="land-header">
        <div className="max-w-6xl mx-auto px-5 h-[72px] flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-accent grid place-items-center"><Radio size={16} className="text-white" /></span>
            <span className="font-extrabold tracking-tight text-[17px]">BlackLiveMobili</span>
          </Link>
          <nav className="mx-auto hidden lg:flex items-center gap-5 text-[13.5px] text-[#41597a]">
            {NAV.map(([href, label]) => <a key={href} href={href} className="hover:text-[#0e1b2c]">{label}</a>)}
          </nav>
          <Link href="/login" className="btn btn-sm btn-ghost ml-auto lg:ml-0">Entrar</Link>
          <Link href="/alugar" className="btn btn-sm btn-primary">Assinar</Link>
        </div>
      </header>

      <section className="hero">
        <div className="aurora" aria-hidden><i className="drift" /><i className="drift" /><i className="drift" /></div>
        <div className="clouds" aria-hidden />
        <div className="max-w-3xl mx-auto px-5 pt-16 pb-8 text-center relative">
          <span className="chip bg-good/10 text-good border-good/30">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-good" /> Android de verdade, ligado 24 horas na nuvem
          </span>
          <h1 className="text-[42px] sm:text-[60px] font-extrabold leading-[1.01] mt-6">
            Celular na nuvem para lives e automações. <span className="mark">Tudo pelo seu celular.</span>
          </h1>
          <p className="text-[15.5px] text-[#41597a] mt-5 max-w-[58ch] mx-auto">
            Alugue um Android dedicado, ponha o vídeo na câmera e entre ao vivo com proteções ligadas. A operação roda na nuvem; você comanda do seu celular.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link href="/amostras" className="btn btn-primary h-12 px-7 text-[14.5px]">Testar grátis por 15 min</Link>
            <a href="#painel" className="btn btn-white h-12 px-7 text-[14.5px]">Ver o painel por dentro</a>
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-7 text-[12px] text-[#41597a]">
            {PROVAS.map(([Icon, t]) => <span key={t} className="flex items-center gap-1.5"><Icon size={13} className="text-good" /> {t}</span>)}
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-5 pb-6 relative">
          <div className="hero-mock">
            <div className="mock">
              <div className="mock-bar"><span className="mock-dot" /><span className="mock-dot" /><span className="mock-dot" /><span className="mock-url">painel · celulares</span><span className="mock-live">2 ao vivo</span></div>
              <div className="mock-body">
                <div className="mock-side">
                  {["Celulares", "Vídeos", "Tarefas", "Apps", "Proxy", "Equipe", "Saldo"].map((s, i) => <span key={s} className={i === 0 ? "on" : ""}>{s}</span>)}
                </div>
                <div className="mock-main">
                  <div className="mock-head"><b>Celulares</b><span className="mock-chip">+ criar</span></div>
                  <div className="mock-grid">
                    {["loja-01", "loja-02", "backup-01", "loja-03"].map((c, i) => (
                      <div key={c} className="mock-card">
                        <span>{c}</span>
                        <div className={`mock-screen ${i < 2 ? "on" : ""}`}><Play size={12} /></div>
                        <em>{i < 2 ? "transmitindo" : "parado"}</em>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-phone floaty">
              <div className="hero-phone-screen">
                <span className="mock-badge"><span className="live-dot h-1.5 w-1.5 rounded-full bg-white" /> ao vivo</span>
                <Play size={20} className="text-white/90" />
              </div>
            </div>
          </div>
        </div>

        <div className="numbers">
          <div className="max-w-6xl mx-auto px-5 py-7 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {NUMEROS.map(([v, l]) => <div key={l}><p className="text-2xl font-extrabold">{v}</p><p className="text-[11.5px] text-[#41597a]">{l}</p></div>)}
          </div>
        </div>
      </section>

      <section className="strip">
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[12.5px] text-[#41597a]">
          <span className="flex items-center gap-1.5"><Smartphone size={13} /> Android dedicado</span>
          <span className="flex items-center gap-1.5"><Wifi size={13} /> IP brasileiro</span>
          <span className="flex items-center gap-1.5"><ShieldCheck size={13} /> proteção de LIVE</span>
          <span className="flex items-center gap-1.5"><HardDrive size={13} /> 20 GB inclusos</span>
          <span className="flex items-center gap-1.5"><Users size={13} /> equipe com permissão</span>
        </div>
      </section>

      <section id="para-quem" className="block">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <Reveal>
            <p className="eyebrow">para quem é</p>
            <h2 className="h2 max-w-[26ch]">Escolha o seu trabalho. O painel já está pronto para ele.</h2>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mt-9">
            {PERSONAS.map(([t, d], i) => (
              <Reveal key={t} delay={((i % 3) + 1) as 1 | 2 | 3}>
                <div className="card card-hover p-6 h-full">
                  <p className="text-[15px] font-semibold text-[#0e1b2c]">{t}</p>
                  <p className="text-[12.5px] text-[#41597a] mt-2">{d}</p>
                  <a href="#painel" className="text-[12px] text-accent mt-4 inline-flex items-center gap-1">ver no painel <ArrowRight size={11} /></a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {BLOCOS.map((b, i) => {
        const Mock = MOCKS[b.mock];
        return (
          <section key={b.h} className={`block zigue ac-${b.mock} ${i % 2 ? "rev" : ""}`}>
            <div className="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-12 items-center">
              <Reveal>
                <div>
                  <p className="eyebrow">{b.eyebrow}</p>
                  <h2 className="h2 max-w-[26ch]">{b.h}</h2>
                  <p className="text-[13.5px] text-[#41597a] mt-3 max-w-[46ch]">{b.d}</p>
                  <ul className="mt-5 space-y-2 text-[13px] text-[#41597a]">
                    {b.bullets.map((x) => <li key={x} className="flex items-center gap-2"><Check size={13} className="text-good" /> {x}</li>)}
                  </ul>
                  <Link href="/alugar" className="btn btn-outline mt-6">Ver no painel <ArrowRight size={14} /></Link>
                </div>
              </Reveal>
              <Reveal delay={2}>
                <div className={`ph ph-${b.mock} ph-pad`}><Mock /></div>
              </Reveal>
            </div>
          </section>
        );
      })}

      <section className="block">
        <div className="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <p className="eyebrow">no bolso</p>
              <h2 className="h2 max-w-[22ch]">O mesmo painel no seu celular.</h2>
              <p className="text-[13.5px] text-[#41597a] mt-3 max-w-[46ch]">
                Instale pela própria página e receba aviso de venda na hora. A LIVE roda na nuvem; seu aparelho só assiste e comanda.
              </p>
              <ul className="mt-5 space-y-2 text-[13px] text-[#41597a]">
                <li className="flex items-center gap-2"><Check size={13} className="text-good" /> aviso de venda push</li>
                <li className="flex items-center gap-2"><Check size={13} className="text-good" /> tela e controles de qualquer lugar</li>
                <li className="flex items-center gap-2"><Check size={13} className="text-good" /> não gasta a bateria do seu aparelho</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={2}>
            <div className="photo-card ph-device min-h-[300px] floaty"><p>painel no bolso · iOS e Android</p></div>
          </Reveal>
        </div>
      </section>

      <section id="painel" className="block dark">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <p className="eyebrow">o painel</p>
          <h2 className="h2 max-w-[30ch] text-white">Feito para quem trabalha com muitos celulares</h2>
          <p className="text-[13.5px] text-[#a8bad3] mt-3 max-w-[54ch]">
            Cada aparelho com nome, grupo, região, IP e permissão própria. Nada de conta compartilhada.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-9">
            {RECURSOS.map(({ icon: Icon, t, d }) => (
              <div key={t} className="card-dark p-6">
                <Icon size={18} className="text-accent2" />
                <p className="text-[13.5px] font-semibold text-white mt-3">{t}</p>
                <p className="text-[12px] text-[#a8bad3] mt-1.5">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">quem usa</p>
              <h2 className="h2 max-w-[24ch]">Operação de verdade, não teste de laboratório.</h2>
            </div>
            <p className="text-[12px] text-[#6b82a3] flex items-center gap-1.5"><Star size={13} className="text-warn" /> 4,9 de 5</p>
          </div>
          <div className="grid md:grid-cols-3 gap-3 mt-8">
            {DEPOIMENTOS.map((d) => (
              <div key={d.n} className="card p-6">
                <Quote size={16} className="text-accent" />
                <p className="text-[13px] text-[#0e1b2c] mt-3 leading-relaxed">{d.t}</p>
                <div className="flex items-center gap-2 mt-5">
                  <span className="h-8 w-8 rounded-full bg-[#eaf2fe] text-accent grid place-items-center text-[11px] font-bold">{d.n[0]}</span>
                  <div>
                    <p className="text-[12px] font-semibold text-[#0e1b2c]">{d.n}</p>
                    <p className="text-[11px] text-[#6b82a3]">{d.c}</p>
                  </div>
                  <span className="ml-auto flex gap-0.5">{Array.from({ length: d.r }).map((_, k) => <Star key={k} size={11} className="text-warn" fill="currentColor" />)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="comparativo" className="block">
        <div className="max-w-3xl mx-auto px-5 py-20">
          <p className="eyebrow">comparativo</p>
          <h2 className="h2">Comum em ferramentas do mercado</h2>
          <div className="card mt-7 overflow-hidden">
            <div className="grid grid-cols-[1.6fr_1fr_1fr] px-4 py-3 text-[11px] uppercase tracking-wider text-[#6b82a3] bg-[#eef4fb]">
              <span>item</span><span className="text-center">aqui</span><span className="text-center">mercado</span>
            </div>
            {COMPARA.map(([item, aqui, mercado]) => (
              <div key={item} className="grid grid-cols-[1.6fr_1fr_1fr] px-4 py-3.5 text-[12.5px] items-center border-t border-[#e7eff8]">
                <span className="text-[#0e1b2c]">{item}</span>
                <span className="text-center text-good font-semibold">{aqui}</span>
                <span className="text-center text-[#6b82a3]">{mercado}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="precos" className="block">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <div className="text-center max-w-2xl mx-auto">
            <p className="eyebrow">preços</p>
            <h2 className="h2">Um preço por celular. Tudo dentro.</h2>
            <p className="text-[13.5px] text-[#41597a] mt-3">Escolha quanto tempo. O celular é o mesmo; muda só o valor.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-3 mt-9">
            {PLANOS.map((p) => (
              <div key={p.nome} className={`card p-6 ${p.destaque ? "border-accent ring-2 ring-accent/20" : ""}`}>
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-[#0e1b2c]">{p.nome}</p>
                  {p.destaque && <span className="chip bg-accent/10 text-accent border-accent/30">mais escolhido</span>}
                </div>
                <p className="text-[12px] text-[#6b82a3]">{p.sub}</p>
                <p className="mt-5 text-[38px] font-extrabold leading-none text-[#0e1b2c]">R$ {p.preco}</p>
                <p className="text-[12px] text-[#6b82a3] mt-1">{p.un}</p>
                <p className="text-[11px] text-[#6b82a3]/80">{p.nota}</p>
                <ul className="mt-5 space-y-2 text-[12.5px] text-[#41597a]">
                  {["aparelho dedicado", "IP brasileiro incluso", "HD virtual 20 GB", "proteção de LIVE", "equipe com permissão"].map((f) => (
                    <li key={f} className="flex items-center gap-1.5"><Check size={12} className="text-good" /> {f}</li>
                  ))}
                </ul>
                <Link href="/alugar" className={`btn w-full mt-6 ${p.destaque ? "btn-primary" : "btn-outline"}`}>Assinar {p.nome.toLowerCase()}</Link>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-[#41597a] mt-5 flex items-center justify-center gap-2"><Zap size={12} className="text-warn" /> Teste antes de assinar: 15 minutos grátis, sem cartão.</p>
        </div>
      </section>

      <section id="faq" className="block">
        <div className="max-w-3xl mx-auto px-5 py-16">
          <h2 className="h2">Dúvidas frequentes</h2>
          <div className="mt-6 space-y-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="card p-4 group">
                <summary className="text-[13.5px] font-semibold text-[#0e1b2c] cursor-pointer list-none flex items-center justify-between">
                  {q} <Zap size={13} className="text-[#6b82a3] group-open:text-accent" />
                </summary>
                <p className="text-[12.5px] text-[#41597a] mt-2">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="final">
        <div className="max-w-3xl mx-auto px-5 py-20 text-center">
          <TrendingUp size={20} className="mx-auto text-accent2" />
          <h2 className="text-[34px] font-extrabold leading-tight mt-3">Ligado 24 horas, sem contar minuto.</h2>
          <p className="text-[14px] text-[#a8bad3] mt-2">Comece com um celular. A operação cresce quando você quiser.</p>
          <div className="flex justify-center gap-2 mt-7">
            <Link href="/alugar" className="btn btn-primary h-12 px-7">Assinar agora</Link>
            <Link href="/amostras" className="btn btn-white h-12 px-7">Testar grátis</Link>
          </div>
        </div>
      </section>

      <footer className="land-footer">
        <div className="max-w-6xl mx-auto px-5 py-10 grid sm:grid-cols-3 gap-6 text-[12px] text-[#41597a]">
          <div>
            <span className="flex items-center gap-2 font-semibold text-[#0e1b2c]"><Radio size={14} className="text-accent" /> BlackLiveMobili</span>
            <p className="mt-2 max-w-[30ch]">Celular na nuvem para LIVE no TikTok Shop, com IP brasileiro e proteção de tela.</p>
            <p className="mt-2 text-[10.5px] text-[#7d90a8]">Fotos ilustrativas de banco livre (Picsum/Unsplash, Wikimedia CC BY-SA).</p>
          </div>
          <div>
            <p className="font-semibold text-[#0e1b2c] mb-2">Produto</p>
            <p><a href="#painel" className="hover:text-[#0e1b2c]">O painel</a></p>
            <p><a href="#precos" className="hover:text-[#0e1b2c]">Preços</a></p>
            <p><Link href="/amostras" className="hover:text-[#0e1b2c]">Amostra grátis</Link></p>
          </div>
          <div>
            <p className="font-semibold text-[#0e1b2c] mb-2">Conta</p>
            <p><Link href="/login" className="hover:text-[#0e1b2c]">Entrar</Link></p>
            <p><Link href="/ajuda" className="hover:text-[#0e1b2c]">Ajuda</Link></p>
            <p><Link href="/afiliados" className="hover:text-[#0e1b2c]">Afiliados</Link></p>
          </div>
        </div>
        <div className="border-t border-[#e3ecf7] py-4 text-center text-[11px] text-[#6b82a3]">© 2026 BlackLiveMobili · celular na nuvem para LIVE</div>
      </footer>
    </div>
  );
}
