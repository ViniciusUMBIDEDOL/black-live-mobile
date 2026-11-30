import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  if (new URL(req.url).searchParams.get("historico")) {
    const eventos = db().prepare("SELECT id,detalhe,created_at FROM eventos_seguranca WHERE org_id=? AND tipo='equipe' AND created_at>? ORDER BY id DESC LIMIT 50")
      .all(c.org.id, Date.now() - 90 * 86_400_000);
    return NextResponse.json({ eventos });
  }
  const membros = db().prepare("SELECT * FROM members WHERE org_id=? ORDER BY id DESC").all(c.org.id);
  const permissoes = db().prepare(
    "SELECT p.*, d.label FROM permissao p JOIN members m ON m.id=p.member_id JOIN devices d ON d.id=p.device_id WHERE m.org_id=?"
  ).all(c.org.id);
  return NextResponse.json({ members: membros, permissoes });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { email, role, deviceIds, acoes } = await req.json().catch(() => ({}));
  if (!email) return NextResponse.json({ error: "e-mail obrigatório" }, { status: 400 });

  const d = db();
  const total = (d.prepare("SELECT COUNT(*) c FROM members WHERE org_id=?").get(c.org.id) as any).c;
  if (total >= 10) return NextResponse.json({ error: "limite de 10 pessoas" }, { status: 400 });

  const info = d.prepare("INSERT INTO members (org_id,email,role,status,created_at) VALUES (?,?,?,'invited',?)")
    .run(c.org.id, email, role || "viewer", Date.now());
  const memberId = Number(info.lastInsertRowid);

  const listaAcoes = Array.isArray(acoes) && acoes.length ? acoes.join(",") : "ver";
  for (const id of Array.isArray(deviceIds) ? deviceIds : []) {
    const dev = d.prepare("SELECT id FROM devices WHERE id=? AND org_id=?").get(Number(id), c.org.id) as any;
    if (dev) d.prepare("INSERT INTO permissao (member_id,device_id,acoes,created_at) VALUES (?,?,?,?)")
      .run(memberId, dev.id, listaAcoes, Date.now());
  }

  d.prepare("INSERT INTO eventos_seguranca (org_id,tipo,detalhe,ip,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, "equipe", `convidou ${email} como ${role || "viewer"} em ${(deviceIds || []).length} aparelho(s)`, null, Date.now());
  return NextResponse.json({ ok: true, id: memberId, permissoes: (deviceIds || []).length });
}

export async function DELETE(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  const d = db();
  d.prepare("DELETE FROM permissao WHERE member_id IN (SELECT id FROM members WHERE id=? AND org_id=?)").run(Number(id), c.org.id);
  const alvo: any = d.prepare("SELECT email FROM members WHERE id=? AND org_id=?").get(Number(id), c.org.id);
  d.prepare("DELETE FROM members WHERE id=? AND org_id=?").run(Number(id), c.org.id);
  if (alvo) d.prepare("INSERT INTO eventos_seguranca (org_id,tipo,detalhe,ip,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, "equipe", `removeu ${alvo.email}`, null, Date.now());
  return NextResponse.json({ ok: true });
}
