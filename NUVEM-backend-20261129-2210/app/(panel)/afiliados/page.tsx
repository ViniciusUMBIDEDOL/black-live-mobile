"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Clipboard, Link2, Loader2, Percent, Wallet } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const PASSOS = [
  ["Ative a sua afiliação", "Aceite as regras e receba o seu link na hora, na mesma conta que você já usa."],
  ["Compartilhe o seu link", "Em vídeos, stories, grupos e conversas. Os textos prontos estão mais abaixo."],
  ["A pessoa cria a conta pelo link", "Ela fica ligada a você como sua indicada direta."],
  ["Ela paga um plano", "Aluguel ou renovação de celular, no cartão ou com o saldo. Cada pagamento gera uma comissão, por 24 meses desde o cadastro."],
  ["A comissão fica pendente por 30 dias", "É o prazo de segurança contra estornos. Você já vê o valor e a data em que ele fica disponível."],
  ["Use como saldo ou saque", "Use como saldo na hora e sem taxa, ou, 90 dias depois do pagamento, peça um saque a partir de R$ 10,00."],
];

const FAQ = [
  ["Como a minha categoria é definida?", "Pelo volume direto do mês anterior: a soma dos pagamentos de plano confirmados das pessoas que você indicou diretamente, no horário de Brasília. A categoria vale o mês inteiro e muda no dia 1º, para cima ou para baixo."],
  ["Por quanto tempo uma pessoa indicada gera comissão?", "Por 24 meses contados do cadastro dela. Nesse período, cada pagamento de plano dela gera uma comissão, mesmo depois de meses sem pagar."],
  ["Por que a comissão fica pendente por 30 dias?", "É o prazo de segurança contra estornos e contestações. Depois de 30 dias, se o pagamento não foi estornado, a comissão fica disponível."],
  ["Qual é o saque mínimo?", "US$ 10,00 em comissões disponíveis, com 90 dias ou mais desde o pagamento (antes disso, elas já podem virar saldo). Você pode ter um pedido de saque aberto por vez; a nossa equipe confere e paga."],
  ["Usar como saldo tem taxa?", "Não. Você escolhe o valor, confirma duas vezes e ele entra na hora no saldo da sua carteira. Depois disso, esse valor não pode mais ser sacado."],
  ["Posso ter mais de uma conta?", "Não. É permitido apenas um cadastro por pessoa, e você não pode ser o seu próprio indicado."],
  ["Quando um pagamento conta?", "Só depois de confirmado pelo meio de pagamento. Um pedido não pago ou recusado não gera comissão."],
  ["E se o pagamento for estornado?", "A comissão daquele pagamento é cancelada. Casos depois da liberação são analisados pela nossa equipe."],
  ["Preciso ter celular ativo?", "Sim. Para receber comissão, a sua conta precisa ter pelo menos 1 celular ativo quando o pagamento do indicado acontece."],
];

export default function Afiliados() {
  const [d, setD] = useState<any>(null);
  const [aceite, setAceite] = useState(false);
  const [copiado, setCopiado] = useState("");
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setD(await fetch("/api/afiliados").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function ativar() {
    if (!aceite) { setErro("aceite as regras primeiro"); return; }
    const r = await fetch("/api/afiliados", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ aceite: true }) });
    if (r.ok) { setErro(""); void carregar(); } else setErro((await r.json()).error || "não ativou");
  }

  function copiar(txt: string, qual: string) {
    navigator.clipboard.writeText(txt); setCopiado(qual); setTimeout(() => setCopiado(""), 2000);
  }

  if (!d) return <p className="text-sm text-muted flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> carregando…</p>;

  return (
    <div className="max-w-[900px]">
      <PageHeader eyebrow="programa" title="Afiliados"
        sub="Indique e receba comissão a cada pagamento de plano dos seus indicados." />

      <section className="card p-5 mb-4">
        <p className="text-[13px]">Compartilhe seu link, acompanhe seus resultados e aumente a sua porcentagem com o volume mensal das suas indicações diretas.</p>
        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          {[["10%", "Inicial", "Até US$ 499,99"], ["15%", "Gold", "De US$ 500,00 a US$ 1.499,99"], ["20%", "Diamante", "A partir de US$ 1.500,00"]].map(([p, n, f]) => (
            <div key={n} className={`card p-3 ${d.faixa_atual === n ? "border-accent" : ""}`}>
              <p className="text-2xl font-bold text-accent2">{p}</p>
              <p className="text-[12px] font-semibold">Afiliado {n}</p>
              <p className="text-[11px] text-muted">{f}</p>
            </div>
          ))}
        </div>
        <p className="text-[11.5px] text-muted mt-3">Comissão sobre cada pagamento de plano dos seus indicados, por 24 meses. A categoria de cada mês vem do volume direto do mês anterior.</p>
        <h3 className="font-semibold mt-4">Sua porcentagem sobe com o seu volume</h3>
        <p className="text-[11.5px] text-muted">O volume direto de um mês define a sua categoria do mês seguinte. Todo mês ela é calculada de novo, para cima ou para baixo.</p>
        <table className="w-full text-[11.5px] mt-2 border border-line rounded-lg overflow-hidden">
          <thead className="bg-panel2 text-muted"><tr><th className="text-left p-2">Categoria</th><th className="text-left p-2">Volume direto no mês anterior</th><th className="text-left p-2">Comissão</th></tr></thead>
          <tbody>
            {[["Afiliado Inicial", "Até US$ 499,99", "10%"], ["Afiliado Gold", "De US$ 500,00 a US$ 1.499,99", "15%"], ["Afiliado Diamante", "A partir de US$ 1.500,00", "20%"]].map(([c, v, p]) => (
              <tr key={c} className="border-t border-line"><td className="p-2">{c}</td><td className="p-2 text-muted">{v}</td><td className="p-2">{p}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="text-[11px] text-muted mt-2">Quem ativa agora começa em Afiliado Inicial (10%).</p>
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <span className="chip"><Percent size={11} /> sua faixa: {d.faixa_atual} · {d.pct}%</span>
          <span className="chip"><Wallet size={11} /> disponível: R$ {((d.disponivel_cents || 0) / 100).toFixed(2).replace(".", ",")}</span>
        </div>
      </section>

      {!d.ativa ? (
        <section className="card p-5 mb-4">
          <h3 className="font-semibold mb-2">Ative a sua afiliação</h3>
          <p className="text-[12px] text-muted mb-3">Na mesma conta que você já usa. O seu link fica pronto na hora.</p>
          <details className="text-[12px] text-muted mb-3">
            <summary className="cursor-pointer">Regras da Afiliação</summary>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Comissão é a porcentagem da sua categoria sobre cada pagamento de plano dos seus indicados diretos, por 24 meses do cadastro.</li>
              <li>Recarga de saldo, proxy, espaço extra e saldo vindo de comissões não geram comissão.</li>
              <li>A categoria do mês vem do volume direto do mês anterior, no horário de Brasília.</li>
              <li>Só indicados diretos; não há comissão em segundo nível.</li>
              <li>Precisa de ao menos 1 celular ativo quando o pagamento acontece.</li>
              <li>Comissão fica pendente 30 dias; saque só com 90 dias, a partir de R$ 10,00.</li>
              <li>Pagamento estornado cancela a comissão. Um cadastro por pessoa.</li>
            </ul>
          </details>
          <label className="flex items-center gap-2 text-[12.5px] mb-3">
            <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="accent-accent" />
            Li e aceito as regras da Afiliação
          </label>
          <button onClick={ativar} className="btn btn-primary">Ativar minha afiliação</button>
          <p className="text-[10.5px] text-muted mt-2">Regras versão afiliacao-2026-11-v1</p>
        </section>
      ) : (
        <section className="card p-5 mb-4">
          <h3 className="font-semibold mb-2 flex items-center gap-2"><Link2 size={15} /> Seu link de indicação</h3>
          <div className="flex gap-2">
            <input readOnly value={d.link || ""} className="input text-[12px]" />
            <button onClick={() => copiar(d.link || "", "link")} className="btn shrink-0">{copiado === "link" ? <Check size={13} /> : <Clipboard size={13} />} Copiar link</button>
          </div>
          <p className="text-[11px] uppercase tracking-wider text-muted mt-4 mb-1">sugestão de legenda</p>
          <textarea readOnly rows={3} className="input text-[12px]" value={`Eu faço LIVE com um celular Android na nuvem, que controlo pelo navegador. Conheça pelo meu link de indicação: ${d.link}`} />
          <button onClick={() => copiar(`Eu faço LIVE com um celular Android na nuvem, que controlo pelo navegador. Conheça pelo meu link de indicação: ${d.link}`, "legenda")} className="btn btn-sm mt-2">
            {copiado === "legenda" ? <Check size={12} /> : <Clipboard size={12} />} Copiar legenda
          </button>
        </section>
      )}

      <h3 className="font-semibold mb-2">Como funciona</h3>
      <ol className="grid sm:grid-cols-2 gap-2 mb-5">
        {PASSOS.map(([t, s], i) => (
          <li key={t} className="card p-3">
            <span className="chip text-[10px] mb-1">passo {i + 1}</span>
            <p className="text-[13px] font-semibold">{t}</p>
            <p className="text-[11.5px] text-muted mt-1">{s}</p>
          </li>
        ))}
      </ol>

      <h3 className="font-semibold mb-2">O que conta e o que não conta</h3>
      <div className="grid sm:grid-cols-2 gap-2 mb-5 text-[12px]">
        <div className="card p-3"><p className="text-good font-semibold mb-1">Conta</p><ul className="list-disc pl-4 space-y-0.5 text-muted"><li>Aluguel de celular (plano novo)</li><li>Renovação do plano</li><li>Plano pago no cartão ou com saldo</li></ul></div>
        <div className="card p-3"><p className="text-bad font-semibold mb-1">Não conta</p><ul className="list-disc pl-4 space-y-0.5 text-muted"><li>Recarga de saldo</li><li>Proxy e espaço extra</li><li>Pagamento estornado</li><li>Seus próprios pagamentos</li></ul></div>
      </div>

      <h3 className="font-semibold mb-2">Como você recebe</h3>
      <div className="grid sm:grid-cols-2 gap-2 mb-5 text-[12px]">
        <div className="card p-3"><p className="font-semibold">Usar como saldo</p><p className="text-muted mt-1">30 dias após o pagamento confirmado. Qualquer valor, na hora, sem taxa. Depois de usado, não pode ser sacado.</p></div>
        <div className="card p-3"><p className="font-semibold">Sacar</p><p className="text-muted mt-1">A partir de R$ 10,00 com 90 dias ou mais, um pedido por vez, por Pix. A equipe confere e paga.</p></div>
      </div>

      <Simulador />

      <h3 className="font-semibold mb-2">Materiais para divulgar</h3>
      <p className="text-[11.5px] text-muted mb-2">Imagens prontas para divulgar. Depois de ativar, elas saem com o seu link e um QR code.</p>
      <div className="grid sm:grid-cols-2 gap-2 mb-5 text-[12px]">
        {[["Story e Status", "1080 × 1920"], ["Feed quadrado", "1080 × 1080"], ["Feed retrato", "1080 × 1350"], ["Horizontal (Facebook, sites e links)", "1200 × 628"]].map(([n, d]) => (
          <div key={n} className="card p-3">
            <p className="font-semibold">{n} <span className="text-muted font-normal">{d}</span></p>
            <div className="flex gap-1.5 mt-2">
              {[1, 2, 3].map((i) => <button key={i} className="btn btn-sm">Baixar imagem</button>)}
            </div>
          </div>
        ))}
      </div>

      <h3 className="font-semibold mb-2">Boas práticas</h3>
      <ul className="list-disc pl-5 text-[12px] text-muted mb-5 space-y-1">
        <li>Diga que é link de indicação e que você recebe comissão.</li>
        <li>Mostre o produto de verdade: sua LIVE e a tela do celular na nuvem.</li>
        <li>Não prometa ganhos nem resultados de vendas.</li>
        <li>Não use o seu próprio link para comprar para você.</li>
      </ul>

      {(d.comissoes || []).length > 0 && (
        <>
          <h3 className="font-semibold mb-2">Suas comissões</h3>
          <div className="card divide-y divide-line mb-5 text-[12px]">
            {d.comissoes.map((c: any) => (
              <div key={c.id} className="p-2.5 flex justify-between">
                <span className="text-muted">{c.indicado || new Date(c.created_at).toLocaleDateString("pt-BR")}</span>
                <span className={c.status === "disponivel" ? "text-good" : "text-muted"}>R$ {(c.valor_cents / 100).toFixed(2)} · {c.status}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 className="font-semibold mb-2">Perguntas frequentes</h3>
      <div className="card divide-y divide-line mb-4">
        {FAQ.map(([q, a]) => (
          <details key={q} className="p-3 text-[12.5px]"><summary className="cursor-pointer font-medium">{q}</summary><p className="text-muted mt-1.5">{a}</p></details>
        ))}
      </div>
      {erro && <p className="text-[12px] text-bad">{erro}</p>}
    </div>
  );
}

function Simulador() {
  const [pessoas, setPessoas] = useState(10);
  const [valor, setValor] = useState(49.99);
  const volume = pessoas * valor;
  const cat: [string, number] = volume <= 499.99 ? ["Afiliado Inicial", 10] : volume <= 1499.99 ? ["Afiliado Gold", 15] : ["Afiliado Diamante", 20];
  const comissao = (volume * cat[1]) / 100;
  return (
    <section className="card p-4 mb-5">
      <h3 className="font-semibold">Simule</h3>
      <p className="text-[11px] text-muted">Exemplo ilustrativo — não é promessa de ganhos</p>
      <label className="block text-[12px] mt-3">Pessoas indicadas pagando um plano: <b>{pessoas}</b></label>
      <input type="range" min={1} max={40} value={pessoas} onChange={(e) => setPessoas(Number(e.target.value))} className="w-full accent-accent" />
      <label className="block text-[12px] mt-2">Quanto cada uma paga de plano por mês (US$)</label>
      <input type="range" min={10} max={100} step={0.01} value={valor} onChange={(e) => setValor(Number(e.target.value))} className="w-full accent-accent" />
      <div className="grid grid-cols-3 gap-2 mt-3 text-[12px]">
        <div><p className="text-muted">Volume direto no mês</p><p className="font-semibold">US$ {volume.toFixed(2)}</p></div>
        <div><p className="text-muted">Categoria do mês seguinte</p><p className="font-semibold">{cat[0]} · {cat[1]}%</p></div>
        <div><p className="text-muted">Comissão de um mês nessa categoria</p><p className="font-semibold">US$ {comissao.toFixed(2)}</p></div>
      </div>
    </section>
  );
}
