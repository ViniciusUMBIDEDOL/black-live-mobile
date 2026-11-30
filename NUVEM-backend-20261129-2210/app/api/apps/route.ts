import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const cat = new URL(req.url).searchParams.get("categoria");
  const rows = cat
    ? db().prepare("SELECT id,pacote,nome,categoria,icone FROM apps_catalogo WHERE categoria=? ORDER BY nome").all(cat)
    : db().prepare("SELECT id,pacote,nome,categoria,icone FROM apps_catalogo ORDER BY categoria, nome").all();
  const categorias = db().prepare("SELECT categoria, COUNT(*) n FROM apps_catalogo GROUP BY categoria ORDER BY categoria").all();
  const instalados = db().prepare("SELECT package, name, version FROM apps WHERE org_id=?").all(c.org.id);
  return NextResponse.json({ apps: rows, categorias, instalados, total: rows.length });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { deviceId, pacote, package: pkg, name, version } = await req.json().catch(() => ({}));

  // instalação avulsa (compatível com o formato antigo)
  if (!deviceId && pkg && name) {
    const info = db().prepare("INSERT INTO apps (org_id,package,name,version,created_at) VALUES (?,?,?,?,?)")
      .run(c.org.id, pkg, name, version || null, Date.now());
    return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid) });
  }

  const dev = db().prepare("SELECT id FROM devices WHERE id=? AND org_id=?").get(Number(deviceId), c.org.id) as any;
  if (!dev) return NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 });
  const app = db().prepare("SELECT * FROM apps_catalogo WHERE pacote=?").get(String(pacote)) as any;
  if (!app) return NextResponse.json({ error: "app fora do catálogo" }, { status: 404 });

  const ja = db().prepare("SELECT id FROM apps WHERE org_id=? AND package=?").get(c.org.id, app.pacote) as any;
  if (ja) {
    db().prepare("UPDATE apps SET name=?, version=? WHERE id=?").run(app.nome, app.versao, ja.id);
    return NextResponse.json({ ok: true, acao: "abrir", pacote: app.pacote, deviceId: dev.id });
  }
  db().prepare("INSERT INTO apps (org_id,package,name,version,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, app.pacote, app.nome, app.versao, Date.now());
  return NextResponse.json({ ok: true, acao: "instalar", pacote: app.pacote, deviceId: dev.id });
}
