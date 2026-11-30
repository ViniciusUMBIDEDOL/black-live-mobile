import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { criarDevice } from "@/lib/devices";
import { conferirCoerencia } from "@/lib/fingerprint";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const rows = db().prepare(
    "SELECT id,pad_code,label,model,android,region,status,provider,camera_state,camera_video_id,created_at,last_seen,fingerprint_json FROM devices WHERE org_id=? ORDER BY id DESC"
  ).all(c.org.id) as any[];
  return NextResponse.json({
    devices: rows.map(({ fingerprint_json, ...r }) => {
      const f = fingerprint_json ? JSON.parse(fingerprint_json) : null;
      return { ...r, fp: f ? { imei: f.imei, mac_wifi: f.mac_wifi, serial: f.serial, build: f.build } : null };
    }),
  });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { label, pais, proxy } = await req.json().catch(() => ({}));

  try {
    const novo = await criarDevice(c.org.id, { label, pais, proxy });
    const erros = conferirCoerencia(novo.fingerprint);
    db().prepare("UPDATE devices SET status='ready' WHERE id=?").run(novo.id);
    return NextResponse.json({
      ok: true,
      id: novo.id,
      pad_code: novo.pad_code,
      fingerprint: novo.fingerprint,
      coerencia: erros.length ? erros : "ok",
    });
  } catch (e: any) {
    return NextResponse.json({ error: "falha no provisionamento", detail: e.message }, { status: 502 });
  }
}
