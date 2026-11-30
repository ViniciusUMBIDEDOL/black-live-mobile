import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { COOKIE } from "@/lib/const";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const aparelhos = (d.prepare("SELECT COUNT(*) c FROM devices WHERE org_id=?").get(c.org.id) as any).c;
  const videos = (d.prepare("SELECT COUNT(*) c FROM videos WHERE org_id=?").get(c.org.id) as any).c;
  const saldo = (d.prepare("SELECT balance_cents b FROM orgs WHERE id=?").get(c.org.id) as any).b;
  return NextResponse.json({
    email: c.account.email,
    aparelhos,
    videos,
    saldo_cents: saldo,
    aviso: "aparelhos, vídeos e saldo são apagados; o acesso termina na hora",
  });
}

export async function DELETE() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  d.transaction(() => {
    d.prepare("DELETE FROM orgs WHERE id=?").run(c.org.id);
    d.prepare("DELETE FROM accounts WHERE id=?").run(c.account.id);
  })();
  const r = NextResponse.json({ ok: true });
  r.cookies.set(COOKIE, "", { maxAge: 0, path: "/" });
  return r;
}
