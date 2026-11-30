import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";


export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const cfg: any = db().prepare("SELECT * FROM acesso_privado WHERE org_id=?").get(c.org.id) ?? {
    exigir_2fa_novo_ip: 1, bloquear_pais_estranho: 0,
  };
  const dois: any = db().prepare("SELECT ativo FROM segredo_2fa WHERE account_id=?").get(c.account.id);
  const sessoes = db().prepare("SELECT id, criado_em, visto_em AS ultimo_em, ip, ua FROM sessoes WHERE account_id=? AND revogada=0 ORDER BY visto_em DESC LIMIT 20").all(c.account.id);
  return NextResponse.json({ cfg, tem2fa: !!dois?.ativo, sessoes });
}

export async function PUT(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const atuais: any = db().prepare("SELECT * FROM acesso_privado WHERE org_id=?").get(c.org.id) ?? { exigir_2fa_novo_ip: 1, bloquear_pais_estranho: 0 };
  const v = {
    exigir_2fa_novo_ip: b.exigir_2fa_novo_ip === undefined ? atuais.exigir_2fa_novo_ip : b.exigir_2fa_novo_ip ? 1 : 0,
    bloquear_pais_estranho: b.bloquear_pais_estranho === undefined ? atuais.bloquear_pais_estranho : b.bloquear_pais_estranho ? 1 : 0,
  };
  db().prepare(`INSERT INTO acesso_privado (org_id,exigir_2fa_novo_ip,bloquear_pais_estranho,atualizado_em) VALUES (?,?,?,?)
    ON CONFLICT(org_id) DO UPDATE SET exigir_2fa_novo_ip=excluded.exigir_2fa_novo_ip, bloquear_pais_estranho=excluded.bloquear_pais_estranho, atualizado_em=excluded.atualizado_em`)
    .run(c.org.id, v.exigir_2fa_novo_ip, v.bloquear_pais_estranho, Date.now());
  return NextResponse.json({ ok: true, cfg: v });
}

export async function DELETE(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id" }, { status: 400 });
  db().prepare("DELETE FROM sessoes WHERE id=? AND account_id=?").run(id, c.account.id);
  return NextResponse.json({ ok: true });
}
