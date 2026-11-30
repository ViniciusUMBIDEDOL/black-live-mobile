"use client";

import { useEffect, useState } from "react";

type Tok = { id: number; nome: string; escopo: string; prefixo: string; created_at: number };

export default function TokensPage() {
  const [lista, setLista] = useState<Tok[]>([]);
  const [novo, setNovo] = useState<string | null>(null);

  const carregar = () =>
    fetch("/api/tokens").then((r) => r.json()).then((j) => setLista(j.tokens || []));

  useEffect(() => { void carregar(); }, []);

  async function criar(escopo: string) {
    const r = await fetch("/api/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: "token " + escopo, escopo }),
    });
    const j = await r.json();
    if (r.ok) { setNovo(j.token); void carregar(); }
  }

  async function revogar(id: number) {
    await fetch("/api/tokens", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    void carregar();
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-lg font-bold">API e tokens</h1>
      <p className="text-[12.5px] text-muted mt-1">
        Use <code className="text-accent2">Authorization: Bearer blm_…</code> em <code>/api/v1/devices</code>.
        Token de leitura não executa ação.
      </p>

      <div className="flex gap-2 mt-4">
        <button onClick={() => criar("write")} className="btn btn-primary h-9 px-3 text-[12px]">Gerar token de escrita</button>
        <button onClick={() => criar("read")} className="btn btn-outline h-9 px-3 text-[12px]">Gerar token de leitura</button>
      </div>

      {novo && (
        <div className="card p-3 mt-4 border-warn/40">
          <p className="text-[11px] text-warn">copie agora, não aparece de novo</p>
          <code className="block mt-1 text-[11.5px] break-all">{novo}</code>
        </div>
      )}

      <div className="card mt-4 divide-y divide-line">
        {lista.length === 0 && <p className="p-4 text-[12px] text-muted">nenhum token</p>}
        {lista.map((t) => (
          <div key={t.id} className="p-3 flex items-center justify-between text-[12px]">
            <div>
              <p className="font-semibold">{t.nome}</p>
              <p className="text-muted">{t.prefixo} · {t.escopo} · {new Date(t.created_at).toLocaleDateString("pt-BR")}</p>
            </div>
            <button onClick={() => revogar(t.id)} className="text-bad text-[11.5px]">revogar</button>
          </div>
        ))}
      </div>
    </div>
  );
}
