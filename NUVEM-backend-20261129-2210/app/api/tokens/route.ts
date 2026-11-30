import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const rows = db().prepare(
    "SELECT id,nome,escopo,last_used_at,created_at,substr(token,1,12)||'…' as prefixo FROM api_tokens WHERE org_id=? ORDER BY id DESC"
  ).all(c.org.id);
  return NextResponse.json({ tokens: rows });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { nome, escopo } = await req.json().catch(() => ({}));
  const token = "blm_" + crypto.randomBytes(24).toString("base64url");
  const info = db().prepare("INSERT INTO api_tokens (org_id,nome,token,escopo,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, nome || "token", token, escopo === "read" ? "read" : "write", Date.now());
  return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid), token }, { status: 201 });
}

export async function DELETE(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  db().prepare("DELETE FROM api_tokens WHERE id=? AND org_id=?").run(id, c.org.id);
  return NextResponse.json({ ok: true });
}
