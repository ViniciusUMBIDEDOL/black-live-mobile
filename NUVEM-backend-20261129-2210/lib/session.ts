import { cookies, headers } from "next/headers";
import { COOKIE, readSession } from "./auth";
import { db } from "./db";

export async function current() {
  const store = await cookies();
  const h = await headers();
  const bearer = h.get("authorization")?.replace(/^Bearer\s+/i, "");
  const s = readSession(bearer || store.get(COOKIE)?.value);
  if (!s) return null;
  const acc = db().prepare("SELECT id,email,name,role FROM accounts WHERE id=?").get(s.accountId) as any;
  const org = db().prepare("SELECT id,name,plan,balance_cents FROM orgs WHERE id=?").get(s.orgId) as any;
  if (!acc || !org) return null;
  return { account: acc, org };
}

export async function requireOrg() {
  const c = await current();
  if (!c) throw new Error("unauth");
  return c;
}
