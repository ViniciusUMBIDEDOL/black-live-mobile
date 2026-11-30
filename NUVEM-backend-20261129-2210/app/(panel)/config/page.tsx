import { Settings, KeyRound, Bell, Globe, CreditCard } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const BLOCOS = [
  { icon: KeyRound, titulo: "Chaves do fornecedor", desc: "AK/SK da VSPhone ficam aqui, nunca no código.", acao: "configurar" },
  { icon: Globe, titulo: "Região padrão", desc: "node Brasil com proxy de São Paulo por criação.", acao: "BR · São Paulo" },
  { icon: Bell, titulo: "Avisos", desc: "e-mail quando um celular cai ou bateria baixa.", acao: "ligado" },
  { icon: CreditCard, titulo: "Cobrança", desc: "Pix e cartão via Asaas, com conciliação automática.", acao: "pendente" },
];

export default function Config() {
  return (
    <div className="max-w-[980px]">
      <PageHeader eyebrow="Conta" title="Configurações" sub="Chaves, região, avisos e cobrança do workspace." />

      <div className="card divide-y divide-line/70">
        {BLOCOS.map(({ icon: Icon, titulo, desc, acao }) => (
          <div key={titulo} className="flex items-center gap-3 p-4">
            <Settings size={15} className="text-accent2" />
            <div className="flex-1">
              <p className="text-[13px] font-semibold">{titulo}</p>
              <p className="text-[11px] text-muted">{desc}</p>
            </div>
            <button className="btn btn-sm btn-ghost">{acao}</button>
          </div>
        ))}
      </div>

      <div className="card p-4 mt-4">
        <h2 className="text-[13px] font-semibold mb-2">Chaves de API do fornecedor</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          <input className="input" placeholder="VSPHONE_AK" />
          <input className="input" type="password" placeholder="VSPHONE_SK" />
        </div>
        <button className="btn btn-primary btn-sm mt-3">Salvar e testar conexão</button>
      </div>
    </div>
  );
}
