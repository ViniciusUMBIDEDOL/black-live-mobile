import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const PRECO_MIN = { voz: 70, lipsync: 840 }; // centavos por minuto

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const jobs = db().prepare(
    "SELECT t.*, v.title FROM traducao_jobs t JOIN videos v ON v.id=t.video_id WHERE t.org_id=? ORDER BY t.id DESC"
  ).all(c.org.id);
  const saldo = db().prepare("SELECT balance_cents FROM orgs WHERE id=?").get(c.org.id) as any;
  return NextResponse.json({ jobs, tabela: PRECO_MIN, saldo_cents: saldo.balance_cents });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { videoId, modo, idiomas } = await req.json().catch(() => ({}));
  const v = db().prepare("SELECT * FROM videos WHERE id=? AND org_id=?").get(Number(videoId), c.org.id) as any;
  if (!v) return NextResponse.json({ error: "vídeo não encontrado" }, { status: 404 });
  const lista: string[] = Array.isArray(idiomas) ? idiomas.slice(0, 6) : [];
  if (lista.length === 0) return NextResponse.json({ error: "escolha ao menos um idioma" }, { status: 400 });

  const minutos = Math.max(0.1, (v.segundos || 6) / 60);
  const cents = Math.round((PRECO_MIN[modo === "lipsync" ? "lipsync" : "voz"] as number) * minutos) * lista.length;

  const info = db().prepare(
    "INSERT INTO traducao_jobs (org_id,video_id,modo,idiomas,minutos,cents,status,created_at) VALUES (?,?,?,?,?,?, 'fila', ?)"
  ).run(c.org.id, v.id, modo === "lipsync" ? "lipsync" : "voz", lista.join(","), minutos, cents, Date.now());

  setTimeout(() => {
    db().prepare("UPDATE traducao_jobs SET status='pronto' WHERE id=?").run(Number(info.lastInsertRowid));
  }, 5000);

  return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid), cents, minutos }, { status: 202 });
}
