"use client";

import { useCallback, useEffect, useState } from "react";
import { Package, Search, Download, Check } from "lucide-react";
import { PageHeader } from "@/components/page-header";

type App = { id: number; pacote: string; nome: string; categoria: string; icone: string | null };

export default function Apps() {
  const [lista, setLista] = useState<App[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [instalados, setInstalados] = useState<any[]>([]);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [devices, setDevices] = useState<any[]>([]);
  const [dev, setDev] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const total = categorias.reduce((s: number, c: any) => s + c.n, 0);

  const carregar = useCallback(async () => {
    const j = await fetch("/api/apps" + (cat ? `?categoria=${encodeURIComponent(cat)}` : "")).then((r) => r.json());
    setLista(j.apps || []); setCategorias(j.categorias || []); setInstalados(j.instalados || []);
    const d = await fetch("/api/devices").then((r) => r.json()).catch(() => ({ devices: [] }));
    setDevices(d.devices || []);
    if (!dev && d.devices?.length) setDev(d.devices[0].id);
  }, [cat, dev]);
  useEffect(() => { void carregar(); }, [carregar]);

  async function instalar(pacote: string) {
    if (!dev) { setMsg("alugue um aparelho primeiro"); return; }
    const r = await fetch("/api/apps", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: dev, pacote }),
    });
    const j = await r.json();
    setMsg(r.ok ? `${j.acao} · ${pacote}` : j.error);
    void carregar();
  }

  const filtrados = lista.filter((a) => (a.nome + a.pacote).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-[1100px]">
      <p className="text-[11.5px] text-muted mb-2">{total} aplicativos · Para fazer lives no TikTok.</p>
      <PageHeader eyebrow="catálogo" title="Aplicativos"
        sub="Instale por aparelho: se já existe, abre; se não, instala sozinho pela loja do próprio celular." />

      <div className="card p-3 mb-4 flex flex-col sm:flex-row gap-2 items-center">
        <select className="input sm:w-[220px]" value={dev ?? ""} onChange={(e) => setDev(Number(e.target.value))}>
          {devices.length === 0 && <option value="">sem aparelho</option>}
          {devices.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="buscar app" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span className="text-[11px] text-muted">{filtrados.length} de {lista.length}</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <button onClick={() => setCat("")} className={`chip ${!cat ? "border-accent text-text" : "text-muted"}`}>todas</button>
        {categorias.map((c) => (
          <button key={c.categoria} onClick={() => setCat(c.categoria)}
            className={`chip ${cat === c.categoria ? "border-accent text-text" : "text-muted"}`}>
            {c.categoria} {c.n}
          </button>
        ))}
      </div>

      {msg && <p className="text-[12px] text-warn mb-3">{msg}</p>}

      <div className="card divide-y divide-line">
        {filtrados.map((a) => {
          const pronto = instalados.some((i) => i.package === a.pacote);
          return (
            <div key={a.id} className="flex items-center gap-3 p-3 text-[12.5px]">
              <div className="h-9 w-9 rounded-lg bg-panel2 border border-line grid place-items-center overflow-hidden">
                {a.icone ? <img src={a.icone} alt="" width={26} height={26} loading="lazy" /> : <Package size={15} className="text-accent2" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{a.nome}</p>
                <p className="text-[11px] text-muted truncate">{a.categoria} · {a.pacote}</p>
              </div>
              <button onClick={() => instalar(a.pacote)} className={`btn btn-sm ${pronto ? "" : "btn-outline"}`}>
                {pronto ? <><Check size={12} /> abrir</> : <><Download size={12} /> instalar</>}
              </button>
            </div>
          );
        })}
        {filtrados.length === 0 && <p className="p-6 text-[13px] text-muted">nada encontrado</p>}
      </div>
    </div>
  );
}
