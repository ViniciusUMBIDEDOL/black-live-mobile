import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const url = new URL(req.url);
  if (url.searchParams.get("execucoes")) {
    const execs = db().prepare(
      "SELECT id,device_id,automacao_id,status,log,created_at FROM execucoes WHERE org_id=? ORDER BY id DESC LIMIT 30"
    ).all(c.org.id);
    return NextResponse.json({ execucoes: execs });
  }
  const plat = url.searchParams.get("plataforma");
  const rows = plat
    ? db().prepare("SELECT * FROM automacoes WHERE plataforma=? ORDER BY nome").all(plat)
    : db().prepare("SELECT * FROM automacoes ORDER BY plataforma, nome").all();
  const plataformas = db().prepare("SELECT plataforma, COUNT(*) n FROM automacoes GROUP BY plataforma ORDER BY n DESC").all();
  return NextResponse.json({ automacoes: rows, plataformas });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { automacaoId, deviceIds } = await req.json().catch(() => ({}));
  const ids: number[] = Array.isArray(deviceIds) ? deviceIds : [];
  if (!automacaoId || ids.length === 0) return NextResponse.json({ error: "escolha a tarefa e ao menos um aparelho" }, { status: 400 });
  if (ids.length > 16) return NextResponse.json({ error: "máximo de 16 aparelhos por lote" }, { status: 400 });

  const d = db();
  const auto = d.prepare("SELECT * FROM automacoes WHERE id=?").get(Number(automacaoId)) as any;
  if (!auto) return NextResponse.json({ error: "tarefa não encontrada" }, { status: 404 });

  const criadas: number[] = [];
  for (const id of ids) {
    const dev = d.prepare("SELECT id FROM devices WHERE id=? AND org_id=?").get(Number(id), c.org.id) as any;
    if (!dev) continue;
    const info = d.prepare("INSERT INTO execucoes (org_id,device_id,automacao_id,status,created_at) VALUES (?,?,?, 'fila', ?)")
      .run(c.org.id, dev.id, auto.id, Date.now());
    criadas.push(Number(info.lastInsertRowid));
  }

  // execução simulada: fila -> rodando -> feito
  setTimeout(() => {
    for (const id of criadas) {
      d.prepare("UPDATE execucoes SET status='rodando', log=? WHERE id=?").run(`iniciando ${auto.slug}`, id);
    }
    setTimeout(() => {
      for (const id of criadas) {
        d.prepare("UPDATE execucoes SET status='feito', finished_at=?, log=? WHERE id=?").run(Date.now(), "concluído sem erro", id);
      }
    }, 4000);
  }, 1200);

  return NextResponse.json({ ok: true, execucoes: criadas, em: ids.length }, { status: 202 });
}
