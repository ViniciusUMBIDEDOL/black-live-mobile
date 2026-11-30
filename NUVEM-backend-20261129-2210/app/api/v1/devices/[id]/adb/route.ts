import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { autorizar, negado } from "@/lib/api-auth";
import { provedor } from "@/lib/providers";
import { tocar } from "@/lib/devices";

/** ADB por token. Ex.: {"comando":"getprop ro.product.model"} */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const a = await autorizar(req, "write");
  if (!a) return negado();
  const { id } = await ctx.params;
  const dev = db().prepare("SELECT id,pad_code FROM devices WHERE id=? AND org_id=?").get(Number(id), a.orgId) as any;
  if (!dev) return NextResponse.json({ error: "aparelho não encontrado" }, { status: 404 });

  const { comando } = await req.json().catch(() => ({}));
  if (!comando) return NextResponse.json({ error: "comando obrigatório" }, { status: 400 });

  try {
    const r = await provedor().adb(dev.pad_code, String(comando));
    tocar(dev.pad_code);
    return NextResponse.json({ ok: r.code === 0, code: r.code, saida: r.saida });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
