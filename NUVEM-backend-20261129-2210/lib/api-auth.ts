import { db } from "@/lib/db";
import { current } from "@/lib/session";

export type ApiCtx = { orgId: number; escopo: string; via: "cookie" | "token" };

function doHeader(req: Request): string | null {
  const h = req.headers.get("authorization") || "";
  const m = h.match(/^Bearer\s+(blm_[A-Za-z0-9_-]+)$/);
  return m ? m[1] : null;
}

/** Aceita sessão por cookie (painel) ou Bearer (API pública). */
export async function autorizar(req: Request, minimo: "read" | "write" = "read"): Promise<ApiCtx | null> {
  const token = doHeader(req);
  if (token) {
    const row = db().prepare("SELECT id, org_id, escopo FROM api_tokens WHERE token=?").get(token) as any;
    if (!row) return null;
    if (minimo === "write" && row.escopo !== "write") return null;
    db().prepare("UPDATE api_tokens SET last_used_at=? WHERE id=?").run(Date.now(), row.id);
    return { orgId: row.org_id, escopo: row.escopo, via: "token" };
  }
  const c = await current();
  if (!c) return null;
  return { orgId: c.org.id, escopo: "write", via: "cookie" };
}

export function negado() {
  return Response.json({ error: "unauth", hint: "use cookie de sessão ou Authorization: Bearer blm_..." }, { status: 401 });
}
