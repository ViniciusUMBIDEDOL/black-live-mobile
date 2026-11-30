import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const FAIXAS = [
  { nome: "Inicial", pct: 10, ate: 49_999 },
  { nome: "Gold", pct: 15, ate: 149_999 },
  { nome: "Diamante", pct: 20, ate: null },
];

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const af = d.prepare("SELECT * FROM afiliacao WHERE org_id=?").get(c.org.id) as any;
  const comissoes = d.prepare("SELECT * FROM comissoes WHERE org_id=? ORDER BY id DESC LIMIT 50").all(c.org.id);
  const volume = (d.prepare("SELECT COALESCE(SUM(valor_cents),0) v FROM comissoes WHERE org_id=? AND created_at > ?")
    .get(c.org.id, Date.now() - 30 * 86_400_000) as any).v;
  const faixa = FAIXAS.find((f) => f.ate === null || volume <= f.ate)!;
  const total = (d.prepare("SELECT COALESCE(SUM(valor_cents),0) v FROM comissoes WHERE org_id=? AND status='disponivel'").get(c.org.id) as any).v;
  return NextResponse.json({
    ativa: !!af?.ativa,
    codigo: af?.codigo ?? null,
    link: af ? `https://blm.semprefoisua.com.br/?ref=${af.codigo}` : null,
    faixa_atual: faixa.nome,
    pct: faixa.pct,
    faixas: FAIXAS,
    volume_cents: volume,
    comissoes,
    disponivel_cents: total,
    minimo_saque_cents: 1000,
  });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const af = d.prepare("SELECT * FROM afiliacao WHERE org_id=?").get(c.org.id) as any;
  if (af) return NextResponse.json({ ok: true, codigo: af.codigo, link: `https://blm.semprefoisua.com.br/?ref=${af.codigo}` });

  const codigo = crypto.randomBytes(4).toString("hex").toUpperCase();
  d.prepare("INSERT INTO afiliacao (org_id,codigo,ativa,created_at) VALUES (?,?,1,?)").run(c.org.id, codigo, Date.now());
  return NextResponse.json({ ok: true, codigo, link: `https://blm.semprefoisua.com.br/?ref=${codigo}` }, { status: 201 });
}
