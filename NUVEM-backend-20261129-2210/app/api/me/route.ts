import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE, readSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { cors, preflight } from "@/lib/cors";

export function OPTIONS(req: Request) {
  return preflight(req);
}

export async function GET(req: Request) {
  const h = cors(req);
  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const doCookie = (await cookies()).get(COOKIE)?.value;
  const s = readSession(bearer || doCookie);
  if (!s) return NextResponse.json({ error: "unauth" }, { status: 401, headers: h });
  const acc = db().prepare("SELECT id,email,name,role FROM accounts WHERE id=?").get(s.accountId) as any;
  const org = db().prepare("SELECT id,name,plan,balance_cents FROM orgs WHERE id=?").get(s.orgId) as any;
  if (!acc || !org) return NextResponse.json({ error: "unauth" }, { status: 401, headers: h });
  return NextResponse.json({ account: acc, org }, { headers: h });
}
