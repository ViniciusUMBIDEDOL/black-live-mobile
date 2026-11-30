import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { autorizar, negado } from "@/lib/api-auth";
import { criarDevice } from "@/lib/devices";

export async function GET(req: Request) {
  const a = await autorizar(req, "read");
  if (!a) return negado();
  const rows = db().prepare(
    "SELECT id,pad_code,label,model,android,region,status,proxy,camera_state,created_at FROM devices WHERE org_id=? ORDER BY id DESC"
  ).all(a.orgId);
  return NextResponse.json({ devices: rows });
}

export async function POST(req: Request) {
  const a = await autorizar(req, "write");
  if (!a) return negado();
  const { label, pais, proxy } = await req.json().catch(() => ({}));
  try {
    const novo = await criarDevice(a.orgId, { label, pais, proxy });
    return NextResponse.json({ ok: true, id: novo.id, pad_code: novo.pad_code, fingerprint: novo.fingerprint }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
