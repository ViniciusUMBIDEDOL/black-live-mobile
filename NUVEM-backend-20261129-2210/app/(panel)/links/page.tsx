"use client";

import { useCallback, useEffect, useState } from "react";
import { Link2, Copy, QrCode, ExternalLink, Clock, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Link = { id: number; token: string; device_label: string | null; expires_at: number };

export default function Links() {
  const [links, setLinks] = useState<Link[] | null>(null);
  const [devices, setDevices] = useState<{ id: number; label: string }[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [horas, setHoras] = useState("24");
  const [copiado, setCopiado] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const [l, d] = await Promise.all([fetch("/api/links"), fetch("/api/devices")]);
    setLinks(l.ok ? (await l.json()).links : []);
    if (d.ok) setDevices((await d.json()).devices);
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function gerar() {
    await fetch("/api/links", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: deviceId || null, horas: Number(horas) }) });
    await carregar();
  }

  async function apagar(id: number) {
    await fetch("/api/links", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    await carregar();
  }

  function copiar(t: string) {
    navigator.clipboard?.writeText(`${location.origin}/s/${t}`);
    setCopiado(t); setTimeout(() => setCopiado(null), 1500);
  }

  return (
    <div className="max-w-[980px]">
      <PageHeader eyebrow="Compartilhar" title="Links públicos" sub="Link temporário de tela, sem login. Expira sozinho." />

      <div className="grid lg:grid-cols-[1fr_300px] gap-4">
        <section className="card divide-y divide-line/70">
          {links === null && <p className="p-4 text-[12px] text-muted">carregando…</p>}
          {links?.length === 0 && <p className="p-4 text-[12px] text-muted">Nenhum link criado.</p>}
          {(links || []).map((l) => (
            <div key={l.id} className="flex items-center gap-3 p-3.5">
              <Link2 size={15} className="text-accent2" />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-mono">/s/{l.token}</p>
                <p className="text-[11px] text-muted flex items-center gap-1">
                  <Clock size={11} /> até {new Date(l.expires_at).toLocaleString("pt-BR")} · {l.device_label || "qualquer"}
                </p>
              </div>
              <button className="btn btn-sm btn-ghost" onClick={() => copiar(l.token)}>
                <Copy size={12} /> {copiado === l.token ? "copiado" : "copiar"}
              </button>
              <a className="btn btn-sm btn-ghost" href={`/s/${l.token}`} target="_blank"><ExternalLink size={12} /></a>
              <button className="text-muted hover:text-bad" onClick={() => apagar(l.id)}><Trash2 size={14} /></button>
            </div>
          ))}
        </section>

        <aside className="card p-4 h-fit">
          <h2 className="text-[13px] font-semibold mb-2 flex items-center gap-2"><QrCode size={14} /> Novo link</h2>
          <label className="text-[11px] text-muted">celular</label>
          <select className="input mt-1 mb-2" value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
            <option value="">qualquer um</option>
            {devices.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
          <label className="text-[11px] text-muted">validade</label>
          <select className="input mt-1 mb-3" value={horas} onChange={(e) => setHoras(e.target.value)}>
            <option value="1">1 hora</option>
            <option value="24">24 horas</option>
            <option value="168">7 dias</option>
          </select>
          <button className="btn btn-primary w-full" onClick={gerar}><Link2 size={14} /> Gerar</button>
        </aside>
      </div>
    </div>
  );
}
