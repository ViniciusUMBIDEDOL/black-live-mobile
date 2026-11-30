import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { codigoAtual, conferir, gerarSegredo, otpauth } from "@/lib/totp";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const d = db();
  const dois = d.prepare("SELECT ativo FROM segredo_2fa WHERE account_id=?").get(c.account.id) as any;
  const sess = d.prepare("SELECT id,ua,ip,criado_em,visto_em,lembrar FROM sessoes WHERE account_id=? AND revogada=0 ORDER BY visto_em DESC LIMIT 20")
    .all(c.account.id);
  return NextResponse.json({ dois_fatores: !!dois?.ativo, sessoes: sess });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { acao, codigo } = await req.json().catch(() => ({}));
  const d = db();

  if (acao === "iniciar2fa") {
    const segredo = gerarSegredo();
    d.prepare(`INSERT INTO segredo_2fa (account_id,segredo,ativo,created_at) VALUES (?,?,0,?)
      ON CONFLICT(account_id) DO UPDATE SET segredo=excluded.segredo, ativo=0`)
      .run(c.account.id, segredo, Date.now());
    return NextResponse.json({ segredo, otpauth: otpauth(segredo, c.account.email), codigo_exemplo: codigoAtual(segredo) });
  }

  if (acao === "confirmar2fa") {
    const row = d.prepare("SELECT segredo FROM segredo_2fa WHERE account_id=?").get(c.account.id) as any;
    if (!row) return NextResponse.json({ error: "inicie a ativação" }, { status: 400 });
    if (!conferir(row.segredo, String(codigo || ""))) return NextResponse.json({ error: "código inválido" }, { status: 400 });
    d.prepare("UPDATE segredo_2fa SET ativo=1 WHERE account_id=?").run(c.account.id);
    return NextResponse.json({ ok: true, dois_fatores: true });
  }

  if (acao === "desligar2fa") {
    d.prepare("UPDATE segredo_2fa SET ativo=0 WHERE account_id=?").run(c.account.id);
    return NextResponse.json({ ok: true, dois_fatores: false });
  }

  return NextResponse.json({ error: "ação inválida" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { sessaoId, tudo } = await req.json().catch(() => ({}));
  const d = db();
  if (tudo) {
    d.prepare("UPDATE sessoes SET revogada=1 WHERE account_id=?").run(c.account.id);
    return NextResponse.json({ ok: true, todas: true });
  }
  d.prepare("UPDATE sessoes SET revogada=1 WHERE id=? AND account_id=?").run(Number(sessaoId), c.account.id);
  return NextResponse.json({ ok: true });
}
