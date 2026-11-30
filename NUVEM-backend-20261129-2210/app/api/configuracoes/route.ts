import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

function ler(org: number) {
  return db().prepare("SELECT * FROM preferencias WHERE org_id=?").get(org) ?? {
    org_id: org, tema: "claro", idioma: "pt", densidade: "confortavel", fuso: "America/Sao_Paulo",
    aviso_venda: 1, aviso_vencimento: 1, aviso_seguranca: 1,
  };
}

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  return NextResponse.json({ prefs: ler(c.org.id) });
}

export async function PUT(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const atuais: any = ler(c.org.id);
  const p = {
    tema: ["claro", "escuro", "auto"].includes(b.tema) ? b.tema : atuais.tema,
    idioma: ["pt", "en", "es"].includes(b.idioma) ? b.idioma : atuais.idioma,
    densidade: ["confortavel", "compacta"].includes(b.densidade) ? b.densidade : atuais.densidade,
    fuso: typeof b.fuso === "string" && b.fuso.length < 40 ? b.fuso : atuais.fuso,
    aviso_venda: b.aviso_venda === undefined ? atuais.aviso_venda : b.aviso_venda ? 1 : 0,
    aviso_vencimento: b.aviso_vencimento === undefined ? atuais.aviso_vencimento : b.aviso_vencimento ? 1 : 0,
    aviso_seguranca: b.aviso_seguranca === undefined ? atuais.aviso_seguranca : b.aviso_seguranca ? 1 : 0,
  };
  db().prepare(`INSERT INTO preferencias (org_id,tema,idioma,densidade,fuso,aviso_venda,aviso_vencimento,aviso_seguranca,atualizado_em)
    VALUES (?,?,?,?,?,?,?,?,?)
    ON CONFLICT(org_id) DO UPDATE SET tema=excluded.tema, idioma=excluded.idioma, densidade=excluded.densidade, fuso=excluded.fuso,
      aviso_venda=excluded.aviso_venda, aviso_vencimento=excluded.aviso_vencimento, aviso_seguranca=excluded.aviso_seguranca, atualizado_em=excluded.atualizado_em`)
    .run(c.org.id, p.tema, p.idioma, p.densidade, p.fuso, p.aviso_venda, p.aviso_vencimento, p.aviso_seguranca, Date.now());
  return NextResponse.json({ ok: true, prefs: ler(c.org.id) });
}
