import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const PLANOS = [
  { dias: 30, cents: 780, protocolo: "HTTP" },
  { dias: 60, cents: 1560, protocolo: "HTTP" },
  { dias: 90, cents: 1950, protocolo: "HTTP" },
];

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const meus = d.prepare("SELECT id,country,kind,host,port,expires_at FROM proxies WHERE org_id=? ORDER BY id DESC").all(c.org.id);
  const saldo = d.prepare("SELECT balance_cents b FROM orgs WHERE id=?").get(c.org.id) as any;
  const inclusos = d.prepare("SELECT COUNT(*) c FROM devices WHERE org_id=? AND (proxy IS NULL OR proxy='')").get(c.org.id) as any;
  return NextResponse.json({ planos: PLANOS, proxies: meus, saldo_cents: saldo.b, aparelhos_com_ip_incluso: inclusos.c });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { country, pais, dias, proprio } = await req.json().catch(() => ({}));
  const d = db();

  if (proprio?.host) {
    const info = d.prepare("INSERT INTO proxies (org_id,country,kind,host,port,user,pass,created_at) VALUES (?,?,?,?,?,?,?,?)")
      .run(c.org.id, String(proprio.pais || "BR"), "proprio", proprio.host, Number(proprio.port) || 1080, proprio.user || null, proprio.pass || null, Date.now());
    return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid), proprio: true }, { status: 201 });
  }

  const plano = PLANOS.find((p) => p.dias === Number(dias)) || PLANOS[0];
  const org = d.prepare("SELECT balance_cents b FROM orgs WHERE id=?").get(c.org.id) as any;
  if (org.b < plano.cents) return NextResponse.json({ error: "saldo insuficiente", falta_cents: plano.cents - org.b }, { status: 402 });

  const destino = String(pais || country || "BR");
  const expira = Date.now() + plano.dias * 86_400_000;
  const host = `ip-${destino.toLowerCase()}-${Math.random().toString(16).slice(2, 8)}.blmproxy.net`;

  d.transaction(() => {
    d.prepare("UPDATE orgs SET balance_cents = balance_cents - ? WHERE id=?").run(plano.cents, c.org.id);
    d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)")
      .run(c.org.id, "proxy", -plano.cents, `IP ${destino} ${plano.dias}d`, Date.now());
    d.prepare("INSERT INTO proxies (org_id,country,kind,host,port,expires_at,created_at) VALUES (?,?,?,?,?,?,?)")
      .run(c.org.id, destino, "static", host, 8080, expira, Date.now());
  })();

  return NextResponse.json({ ok: true, host, porta: 8080, protocolo: "HTTP", expires: expira, cents: plano.cents }, { status: 201 });
}
