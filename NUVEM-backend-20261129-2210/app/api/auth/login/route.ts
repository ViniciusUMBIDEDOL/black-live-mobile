import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { COOKIE, makeSession, verifyPassword } from "@/lib/auth";
import { cors, preflight } from "@/lib/cors";

export function OPTIONS(req: Request) {
  return preflight(req);
}

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  const h = cors(req);
  const d = db();
  const acc = d.prepare("SELECT * FROM accounts WHERE email=?").get(email) as any;
  if (!acc || !verifyPassword(password || "", acc.pass_hash)) {
    return NextResponse.json({ error: "credenciais inválidas" }, { status: 401, headers: h });
  }
  const org = d.prepare("SELECT id FROM orgs WHERE owner_id=? LIMIT 1").get(acc.id) as any;
  if (!org) return NextResponse.json({ error: "workspace ausente" }, { status: 500, headers: h });

  const token = makeSession(acc.id, org.id);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  d.prepare("INSERT INTO sessoes (account_id,ip,ua,criado_em,visto_em,lembrar,revogada) VALUES (?,?,?,?,?,0,0)")
    .run(acc.id, ip, (req.headers.get("user-agent") || "").slice(0, 160), Date.now(), Date.now());

  const origin = req.headers.get("origin") || "";
  const externo = !!origin && !origin.includes("blm.semprefoisua.com.br");
  const res = NextResponse.json({ ok: true, token, conta: { email: acc.email, nome: acc.name } }, { headers: h });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: externo ? "none" : "lax",
    secure: externo || process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
