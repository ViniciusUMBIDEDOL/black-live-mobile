import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const PRECO_CENTRAL = 6000; // R$ 60 / 30 dias

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const rows = db().prepare(
    `SELECT c.*, d.label FROM central c JOIN devices d ON d.id=c.device_id WHERE c.org_id=?`
  ).all(c.org.id);
  return NextResponse.json({ central: rows });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { deviceId, acao } = await req.json().catch(() => ({}));
  const d = db();
  const dev = d.prepare("SELECT id FROM devices WHERE id=? AND org_id=?").get(Number(deviceId), c.org.id) as any;
  if (!dev) return NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 });

  const atual = d.prepare("SELECT * FROM central WHERE device_id=?").get(dev.id) as any;

  if (acao === "off") {
    d.prepare("UPDATE central SET ativa=0 WHERE device_id=?").run(dev.id);
    return NextResponse.json({ ok: true, ativa: false });
  }

  if (atual?.ativa && atual.vence_em > Date.now()) return NextResponse.json({ ok: true, ativa: true, vence_em: atual.vence_em });

  const org = d.prepare("SELECT balance_cents FROM orgs WHERE id=?").get(c.org.id) as any;
  if (org.balance_cents < PRECO_CENTRAL) {
    return NextResponse.json({ error: "saldo insuficiente", falta_cents: PRECO_CENTRAL - org.balance_cents }, { status: 402 });
  }

  const vence = Date.now() + 30 * 86_400_000;
  d.transaction(() => {
    d.prepare("UPDATE orgs SET balance_cents = balance_cents - ? WHERE id=?").run(PRECO_CENTRAL, c.org.id);
    d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)")
      .run(c.org.id, "central", -PRECO_CENTRAL, "Central da LIVE 30 dias", Date.now());
    d.prepare(`INSERT INTO central (org_id,device_id,ativa,vence_em,gmv_cents,espectadores,itens,created_at)
      VALUES (?,?,1,?,?,?,?,?)
      ON CONFLICT(device_id) DO UPDATE SET ativa=1, vence_em=excluded.vence_em`)
      .run(c.org.id, dev.id, vence, 141320, 96, 7, Date.now());
  })();

  return NextResponse.json({ ok: true, ativa: true, vence_em: vence, preco_cents: PRECO_CENTRAL });
}
