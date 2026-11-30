import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const SONDAS = [
  "/.env", "/wp-admin", "/phpmyadmin", "/.git/config", "/actuator/env",
  "/backup.zip", "/db.sql", "/docker-compose.yml", "/__canary/ping",
];

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const eventos = db().prepare("SELECT * FROM eventos_seguranca ORDER BY id DESC LIMIT 50").all();
  const resumo = db().prepare(`
    SELECT tipo, COUNT(*) n, MAX(created_at) ultimo FROM eventos_seguranca
    WHERE created_at > ? GROUP BY tipo
  `).all(Date.now() - 7 * 86_400_000);
  return NextResponse.json({ eventos, resumo, sondas: SONDAS });
}

export async function POST(req: Request) {
  const { tipo, detalhe } = await req.json().catch(() => ({}));
  const c = await current().catch(() => null);
  db().prepare("INSERT INTO eventos_seguranca (org_id,tipo,detalhe,ip,created_at) VALUES (?,?,?,?,?)")
    .run(c?.org.id ?? null, String(tipo || "nota"), String(detalhe || "").slice(0, 300), "manual", Date.now());
  return NextResponse.json({ ok: true });
}
