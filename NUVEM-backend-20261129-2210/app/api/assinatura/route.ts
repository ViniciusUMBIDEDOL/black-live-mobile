import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const PLANOS = { mensal: { cents: 9990, dias: 30 }, teste: { cents: 2790, dias: 2 } };

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const rows = db().prepare(
    "SELECT a.*, d.label FROM assinaturas a JOIN devices d ON d.id=a.device_id WHERE a.org_id=? ORDER BY a.id DESC"
  ).all(c.org.id);
  const saldo = db().prepare("SELECT balance_cents FROM orgs WHERE id=?").get(c.org.id) as any;
  return NextResponse.json({ assinaturas: rows, saldo_cents: saldo.balance_cents, planos: PLANOS });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { deviceId, tipo } = await req.json().catch(() => ({}));
  const plano = PLANOS[(tipo as keyof typeof PLANOS) || "mensal"];
  const d = db();
  const dev = d.prepare("SELECT id FROM devices WHERE id=? AND org_id=?").get(Number(deviceId), c.org.id) as any;
  if (!dev) return NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 });

  const org = d.prepare("SELECT balance_cents FROM orgs WHERE id=?").get(c.org.id) as any;
  if (org.balance_cents < plano.cents) {
    return NextResponse.json({ error: "saldo insuficiente", falta_cents: plano.cents - org.balance_cents }, { status: 402 });
  }

  const vence = Date.now() + plano.dias * 86_400_000;
  d.transaction(() => {
    d.prepare("UPDATE orgs SET balance_cents = balance_cents - ? WHERE id=?").run(plano.cents, c.org.id);
    d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)")
      .run(c.org.id, "plano", -plano.cents, `renovação ${tipo || "mensal"}`, Date.now());
    d.prepare("INSERT INTO assinaturas (org_id,device_id,tipo,cents,vence_em,ativa,created_at) VALUES (?,?,?,?,?,1,?)")
      .run(c.org.id, dev.id, tipo || "mensal", plano.cents, vence, Date.now());
    d.prepare("UPDATE devices SET status='ready' WHERE id=?").run(dev.id);
  })();

  return NextResponse.json({ ok: true, vence_em: vence, cents: plano.cents });
}
