import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  return NextResponse.json({ videos: db().prepare("SELECT * FROM videos WHERE org_id=? ORDER BY id DESC").all(c.org.id) });
}

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { title, seconds } = await req.json();
  if (!title) return NextResponse.json({ error: "título obrigatório" }, { status: 400 });
  const info = db().prepare("INSERT INTO videos (org_id,title,file,seconds,created_at) VALUES (?,?,?,?,?)")
    .run(c.org.id, title, title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".mp4", Number(seconds) || 0, Date.now());
  return NextResponse.json({ ok: true, id: info.lastInsertRowid });
}
