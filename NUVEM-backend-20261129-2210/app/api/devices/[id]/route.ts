import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { deviceComFingerprint } from "@/lib/devices";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await ctx.params;
  const dev = deviceComFingerprint(c.org.id, Number(id));
  if (!dev) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
  const { fingerprint_json, ...resto } = dev;
  return NextResponse.json({ device: resto });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json();
  const d = db();
  const dev = d.prepare("SELECT * FROM devices WHERE id=? AND org_id=?").get(id, c.org.id) as any;
  if (!dev) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
  if (body.status && ["live", "idle", "provisioning"].includes(body.status)) {
    d.prepare("UPDATE devices SET status=? WHERE id=?").run(body.status, id);
  }
  if (body.label) d.prepare("UPDATE devices SET label=? WHERE id=?").run(body.label, id);
  if (body.proxy !== undefined) d.prepare("UPDATE devices SET proxy=? WHERE id=?").run(body.proxy, id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await ctx.params;
  db().prepare("DELETE FROM devices WHERE id=? AND org_id=?").run(id, c.org.id);
  return NextResponse.json({ ok: true });
}
