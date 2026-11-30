import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { COOKIE, hashPassword, makeSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, name, password } = await req.json();
  if (!email || !password || password.length < 8) {
    return NextResponse.json({ error: "email e senha (8+) obrigatórios" }, { status: 400 });
  }
  const d = db();
  if (d.prepare("SELECT 1 FROM accounts WHERE email=?").get(email)) {
    return NextResponse.json({ error: "email já cadastrado" }, { status: 409 });
  }
  const now = Date.now();
  const acc = d.prepare("INSERT INTO accounts (email,name,pass_hash,role,created_at) VALUES (?,?,?,?,?)")
    .run(email, name || email.split("@")[0], hashPassword(password), "owner", now);
  const org = d.prepare("INSERT INTO orgs (owner_id,name,plan,balance_cents,created_at) VALUES (?,?,?,?,?)")
    .run(acc.lastInsertRowid, name || "Meu workspace", "start", 0, now);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeSession(Number(acc.lastInsertRowid), Number(org.lastInsertRowid)), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
