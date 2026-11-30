import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { enfileirar, estado, injetar, parar } from "@/lib/camera";

async function ctx(id: number) {
  const c = await current();
  if (!c) return { erro: NextResponse.json({ error: "unauth" }, { status: 401 }) };
  const dev = db().prepare("SELECT id,pad_code FROM devices WHERE id=? AND org_id=?").get(id, c.org.id) as any;
  if (!dev) return { erro: NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 }) };
  return { dev };
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const { erro, dev } = await ctx(id);
  if (erro) return erro;
  return NextResponse.json({ camera: estado(dev.id) });
}

/** Enfileira um vídeo no aparelho. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const { erro, dev } = await ctx(id);
  if (erro) return erro;
  const { videoId } = await req.json().catch(() => ({}));
  if (!videoId) return NextResponse.json({ error: "videoId obrigatório" }, { status: 400 });
  try {
    enfileirar(dev.id, Number(videoId));
    return NextResponse.json({ ok: true, fila: db().prepare("SELECT COUNT(*) c FROM device_videos WHERE device_id=?").get(dev.id) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

/** Inicia a injeção (resposta imediata; estado consultável no GET). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const { erro, dev } = await ctx(id);
  if (erro) return erro;
  const { videoId, loop } = await req.json().catch(() => ({}));
  if (!videoId) return NextResponse.json({ error: "videoId obrigatório" }, { status: 400 });
  try {
    const r = injetar(dev.id, Number(videoId), loop !== false);
    return NextResponse.json({ ok: true, ...r, camera: estado(dev.id) }, { status: 202 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const { erro, dev } = await ctx(id);
  if (erro) return erro;
  await parar(dev.id);
  return NextResponse.json({ ok: true });
}
