import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

export async function GET(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const cat = new URL(req.url).searchParams.get("categoria");
  const rows = cat
    ? db().prepare("SELECT * FROM guias WHERE categoria=? ORDER BY ordem").all(cat)
    : db().prepare("SELECT * FROM guias ORDER BY categoria, ordem").all();
  const categorias = db().prepare("SELECT categoria, COUNT(*) n FROM guias GROUP BY categoria ORDER BY categoria").all();
  return NextResponse.json({ guias: rows, categorias });
}
