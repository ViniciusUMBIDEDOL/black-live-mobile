import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

function token() {
  return Math.random().toString(36).slice(2, 8).replace(/[^a-z0-9]/g, "");
}

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const rows = db().prepare(
    `SELECT s.*, d.label AS device_label FROM shares s LEFT JOIN devices d ON d.id=s.device_id
     WHERE s.org_id=? ORDER BY s.id DESC`).all(c.org.id);
  return NextResponse.json({ links: rows });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { deviceId, horas } = await req.json();
  const h = Number(horas) || 24;
  const info = db().prepare("INSERT INTO shares (org_id,device_id,token,expires_at,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, deviceId || null, token(), Date.now() + h * 3600_000, Date.now());
  return NextResponse.json({ ok: true, id: info.lastInsertRowid });
}

export async function DELETE(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await req.json();
  db().prepare("DELETE FROM shares WHERE id=? AND org_id=?").run(id, c.org.id);
  return NextResponse.json({ ok: true });
}
