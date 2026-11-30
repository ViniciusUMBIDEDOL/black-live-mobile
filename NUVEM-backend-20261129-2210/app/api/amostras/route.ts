import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const lojas = db().prepare("SELECT DISTINCT loja FROM amostras").all();
  const itens = db().prepare("SELECT * FROM amostras ORDER BY comissao_pct DESC").all();
  const pedidos = db().prepare(
    "SELECT p.*, a.produto, a.loja FROM amostra_pedidos p JOIN amostras a ON a.id=p.amostra_id WHERE p.org_id=? ORDER BY p.id DESC"
  ).all(c.org.id);
  const celular = db().prepare("SELECT COUNT(*) c FROM devices WHERE org_id=? AND status IN ('running','ready')").get(c.org.id) as any;
  const saldo = db().prepare("SELECT balance_cents FROM orgs WHERE id=?").get(c.org.id) as any;
  const apto = celular.c > 0 && saldo.balance_cents >= 1200;
  return NextResponse.json({ itens, pedidos, lojas, apto, falta_cents: Math.max(0, 1200 - saldo.balance_cents) });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { amostraId } = await req.json().catch(() => ({}));
  const a = db().prepare("SELECT * FROM amostras WHERE id=?").get(Number(amostraId)) as any;
  if (!a) return NextResponse.json({ error: "amostra não encontrada" }, { status: 404 });

  const celular = db().prepare("SELECT COUNT(*) c FROM devices WHERE org_id=? AND status IN ('running','ready')").get(c.org.id) as any;
  if (celular.c === 0) return NextResponse.json({ error: "alugue um aparelho antes" }, { status: 400 });

  const info = db().prepare("INSERT INTO amostra_pedidos (org_id,amostra_id,status,created_at) VALUES (?,?, 'pedido', ?)")
    .run(c.org.id, a.id, Date.now());
  return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid), prazo_dias: 7, comissao_pct: a.comissao_pct }, { status: 201 });
}
