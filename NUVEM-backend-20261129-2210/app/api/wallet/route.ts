import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const entries = db().prepare("SELECT * FROM wallet_entries WHERE org_id=? ORDER BY id DESC").all(c.org.id);
  return NextResponse.json({ balance_cents: c.org.balance_cents, entries });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { cents } = await req.json();
  const v = Math.round(Number(cents));
  if (!v || v <= 0) return NextResponse.json({ error: "valor inválido" }, { status: 400 });
  const d = db();
  d.prepare("UPDATE orgs SET balance_cents = balance_cents + ? WHERE id=?").run(v, c.org.id);
  d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, "recarga", v, "Pix", Date.now());
  return NextResponse.json({ ok: true });
}
