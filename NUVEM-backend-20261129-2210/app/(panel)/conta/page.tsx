"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";

export default function Conta() {
  const [d, setD] = useState<any>(null);
  const [confirma, setConfirma] = useState(false);
  const router = useRouter();

  const carregar = useCallback(async () => {
    setD(await fetch("/api/conta").then((r) => r.json()).catch(() => null));
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  async function excluir() {
    await fetch("/api/conta", { method: "DELETE" });
    router.push("/login");
  }

  const brl = (c: number) => (c / 100).toFixed(2);

  return (
    <div className="max-w-[760px]">
      <PageHeader eyebrow="conta" title="Minha conta" sub="Dados, consumo e exclusão." />

      <div className="card p-4 space-y-2 text-[12.5px]">
        <p><span className="text-muted">e-mail:</span> {d?.email}</p>
        <p><span className="text-muted">aparelhos:</span> {d?.aparelhos}</p>
        <p><span className="text-muted">vídeos:</span> {d?.videos}</p>
        <p><span className="text-muted">saldo:</span> R$ {brl(d?.saldo_cents || 0)}</p>
      </div>

      <div className="card p-4 mt-4">
        <p className="text-[13px] font-semibold">excluir conta</p>
        <p className="text-[12px] text-muted mt-1">{d?.aviso}</p>
        {!confirma ? (
          <button onClick={() => setConfirma(true)} className="btn btn-sm border-bad/40 text-bad mt-3">excluir minha conta</button>
        ) : (
          <div className="flex gap-2 mt-3">
            <button onClick={excluir} className="btn btn-sm btn-primary">confirmar exclusão</button>
            <button onClick={() => setConfirma(false)} className="btn btn-sm btn-ghost">voltar</button>
          </div>
        )}
      </div>
    </div>
  );
}
