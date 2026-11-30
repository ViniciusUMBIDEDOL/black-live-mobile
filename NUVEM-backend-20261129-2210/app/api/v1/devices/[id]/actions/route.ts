import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { autorizar, negado } from "@/lib/api-auth";
import { provedor } from "@/lib/providers";
import { estado, injetar, parar } from "@/lib/camera";

/** Ações de dispositivo por API: start, stop, inject, camera-off. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const a = await autorizar(req, "write");
  if (!a) return negado();
  const { id } = await ctx.params;
  const dev = db().prepare("SELECT id,pad_code FROM devices WHERE id=? AND org_id=?").get(id, a.orgId) as any;
  if (!dev) return NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 });

  const { acao, videoId, loop } = await req.json().catch(() => ({}));
  const p = provedor();

  try {
    switch (acao) {
      case "start":
        await p.iniciar(dev.pad_code);
        db().prepare("UPDATE devices SET status='running' WHERE id=?").run(dev.id);
        return NextResponse.json({ ok: true, status: "running" });
      case "stop":
        await p.parar(dev.pad_code);
        db().prepare("UPDATE devices SET status='stopped' WHERE id=?").run(dev.id);
        return NextResponse.json({ ok: true, status: "stopped" });
      case "inject":
        if (!videoId) return NextResponse.json({ error: "videoId obrigatório" }, { status: 400 });
        {
          const r = injetar(dev.id, Number(videoId), loop !== false);
          return NextResponse.json({ ok: true, ...r, camera: estado(dev.id) }, { status: 202 });
        }
      case "camera-off":
        await parar(dev.id);
        return NextResponse.json({ ok: true, camera: estado(dev.id) });
      default:
        return NextResponse.json({ error: "acao inválida", aceitas: ["start", "stop", "inject", "camera-off"] }, { status: 400 });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
