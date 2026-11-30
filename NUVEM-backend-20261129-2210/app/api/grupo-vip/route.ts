import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const META_CENTS = 200_000; // R$ 2.000 lidos pela Central
const DIAS_MIN = 3;

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const gmv = (d.prepare("SELECT COALESCE(SUM(gmv_cents),0) g FROM central WHERE org_id=?").get(c.org.id) as any).g;
  const dias = (d.prepare("SELECT COUNT(DISTINCT date(created_at/1000,'unixepoch')) n FROM central WHERE org_id=? AND gmv_cents>0").get(c.org.id) as any).n;
  const plano = (d.prepare("SELECT COUNT(*) c FROM assinaturas WHERE org_id=? AND ativa=1").get(c.org.id) as any).c;
  const centralLigada = (d.prepare("SELECT COUNT(*) c FROM central WHERE org_id=? AND ativa=1").get(c.org.id) as any).c;

  const criterios = [
    { chave: "plano", ok: plano > 0, texto: "plano pago ativo" },
    { chave: "central", ok: centralLigada > 0, texto: "Central da LIVE ligada" },
    { chave: "valor", ok: gmv >= META_CENTS, texto: `R$ ${(gmv / 100).toFixed(2)} de R$ 2.000,00` },
    { chave: "dias", ok: dias >= DIAS_MIN, texto: `${dias} de ${DIAS_MIN} dias distintos de LIVE` },
  ];
  return NextResponse.json({
    dentro: criterios.every((x) => x.ok),
    criterios,
    gmv_cents: gmv,
    progresso_pct: Math.min(100, Math.round((gmv / META_CENTS) * 100)),
  });
}
