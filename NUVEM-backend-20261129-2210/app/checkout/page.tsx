"use client";

import { useState } from "react";
import Link from "next/link";

type Pix = { pix: string; valor: number; orderId: number; txid: string };

export default function CheckoutPage() {
  const [pix, setPix] = useState<Pix | null>(null);
  const [estado, setEstado] = useState<"idle" | "gerando" | "pago" | "erro">("idle");
  const [msg, setMsg] = useState("");
  const [dev, setDev] = useState<any>(null);

  async function gerar() {
    setEstado("gerando");
    const r = await fetch("/api/checkout/trial", { method: "POST" });
    const j = await r.json();
    if (!r.ok) { setEstado("erro"); setMsg(j.error || "falha"); return; }
    setPix(j); setEstado("idle");
  }

  async function confirmar() {
    if (!pix) return;
    const r = await fetch("/api/checkout/trial", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: pix.orderId, txid: pix.txid }),
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || "falha"); return; }
    setDev(j); setEstado("pago");
  }

  return (
    <main className="min-h-screen bg-ink text-text grid place-items-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#dbe6f3] p-6 shadow-xl">
        <p className="text-[11px] uppercase tracking-widest text-[#69809b]">teste de 2 dias</p>
        <h1 className="text-2xl font-bold mt-1">R$ 27,90 · 1 celular</h1>
        <p className="text-[13px] text-[#41597a] mt-2">Pix em um clique, sem cartão e sem recarga. O aparelho é provisionado na confirmação.</p>

        {!pix && (
          <button onClick={gerar} disabled={estado === "gerando"}
            className="mt-5 w-full h-11 rounded-xl bg-accent text-white font-semibold disabled:opacity-60">
            {estado === "gerando" ? "Gerando Pix…" : "Gerar Pix do teste"}
          </button>
        )}

        {pix && estado !== "pago" && (
          <div className="mt-5">
            <div className="rounded-xl bg-panel2 border border-line p-3">
              <p className="text-[11px] text-[#69809b]">Pix copia e cola</p>
              <textarea readOnly value={pix.pix} className="w-full h-24 text-[10px] bg-transparent resize-none outline-none mt-1" />
            </div>
            <button onClick={() => navigator.clipboard.writeText(pix.pix)} className="mt-2 w-full h-9 rounded-lg border border-[#cddcec] text-[12px] font-semibold">Copiar código</button>
            <button onClick={confirmar} className="mt-2 w-full h-11 rounded-xl bg-good text-white font-semibold">Já paguei · provisionar</button>
          </div>
        )}

        {estado === "pago" && dev && (
          <div className="mt-5 rounded-xl border border-[#bfe6cd] bg-[#f0fbf4] p-3 text-[12px]">
            <p className="font-semibold text-[#0d7a3d]">Aparelho provisionado: {dev.pad_code}</p>
            <p className="mt-1 text-[#41597a]">IMEI {dev.fingerprint?.imei} · MAC {dev.fingerprint?.mac_wifi}</p>
            <Link href="/celulares" className="mt-3 inline-block text-[#1d4ed8] font-semibold">Abrir no painel →</Link>
          </div>
        )}

        {msg && <p className="mt-3 text-[12px] text-[#b42318]">{msg}</p>}
      </div>
    </main>
  );
}
