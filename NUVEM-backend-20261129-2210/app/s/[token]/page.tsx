import { Smartphone, Radio, Battery, Signal } from "lucide-react";

export default async function Share({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-md card overflow-hidden">
        <div className="flex items-center justify-between px-4 h-12 border-b border-line bg-panel/60">
          <span className="flex items-center gap-2 text-[12px] font-semibold">
            <Radio size={14} className="text-accent2" /> BlackLiveMobili
          </span>
          <span className="chip text-good border-good/30 bg-good/10">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-good" /> ao vivo
          </span>
        </div>
        <div className="aspect-[9/16] bg-ink relative grid place-items-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(59,130,246,.18),transparent_60%)]" />
          <Smartphone size={40} className="text-muted" />
          <p className="absolute bottom-3 text-[10px] text-muted">token {token} · somente leitura</p>
        </div>
        <div className="flex items-center justify-between px-4 h-11 text-[11px] text-muted border-t border-line">
          <span>loja-01 · Pixel 9</span>
          <span className="flex items-center gap-2"><Battery size={12} /> 82% <Signal size={12} /> 4G</span>
        </div>
      </div>
    </div>
  );
}
