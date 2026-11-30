import crypto from "node:crypto";
export { COOKIE } from "./const";

const SECRET = process.env.BLM_SECRET || "dev-secret-troque-em-producao";

export function hashPassword(pass: string, salt?: string) {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const h = crypto.scryptSync(pass, s, 64).toString("hex");
  return `${s}:${h}`;
}

export function verifyPassword(pass: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const h = crypto.scryptSync(pass, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(h, "hex"), Buffer.from(hash, "hex"));
}

function sign(data: string) {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function makeSession(accountId: number, orgId: number) {
  const body = Buffer.from(JSON.stringify({ a: accountId, o: orgId, t: Date.now() })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readSession(token?: string | null) {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (sign(body) !== sig) return null;
  try {
    const d = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!d?.a || !d?.o) return null;
    return { accountId: d.a as number, orgId: d.o as number };
  } catch {
    return null;
  }
}
