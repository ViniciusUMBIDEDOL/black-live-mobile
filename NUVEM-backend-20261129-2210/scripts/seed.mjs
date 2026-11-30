import Database from "better-sqlite3";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "data");
fs.mkdirSync(DIR, { recursive: true });
const d = new Database(path.join(DIR, "blm.db"));
d.pragma("journal_mode = WAL");

function hash(p) {
  const s = crypto.randomBytes(16).toString("hex");
  return s + ":" + crypto.scryptSync(p, s, 64).toString("hex");
}

d.exec(fs.readFileSync(path.join(process.cwd(), "scripts/schema.sql"), "utf8"));

const now = Date.now();
const email = "dvs@blacklive.app";
let acc = d.prepare("SELECT id FROM accounts WHERE email=?").get(email);
if (!acc) {
  acc = d.prepare("INSERT INTO accounts (email,name,pass_hash,role,created_at) VALUES (?,?,?,?,?)")
    .run(email, "DVS", hash("BlackLive#2026"), "owner", now);
}
const accId = Number(acc.lastInsertRowid || acc.id);

let org = d.prepare("SELECT id FROM orgs WHERE owner_id=?").get(accId);
if (!org) {
  org = d.prepare("INSERT INTO orgs (owner_id,name,plan,balance_cents,created_at) VALUES (?,?,?,?,?)")
    .run(accId, "BlackLive", "scale", 10820, now);
}
const orgId = Number(org.lastInsertRowid || org.id);

d.prepare("DELETE FROM devices WHERE org_id=?").run(orgId);
const devs = [
  ["BLM-4KJ2A", "loja-01", "Pixel 9", "15", "BR · São Paulo", "177.54.144.22", "live"],
  ["BLM-9QW7C", "loja-02", "S24 Ultra", "14", "BR · São Paulo", "191.6.201.7", "live"],
  ["BLM-2ZX8M", "backup-01", "Xiaomi 15 Pro", "15", "BR · Rio", null, "idle"],
  ["BLM-7TR4P", "loja-03", "Reno12", "14", "US · Miami", "45.134.140.131", "idle"],
];
for (const [pad, label, model, android, region, proxy, status] of devs) {
  d.prepare(`INSERT INTO devices (org_id,pad_code,label,model,android,region,proxy,status,created_at)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(orgId, pad, label, model, android, region, proxy, status, now);
}

d.prepare("DELETE FROM apps WHERE org_id=?").run(orgId);
for (const [pkg, nome, ver, tam] of [
  ["com.tiktok.shop", "TikTok Shop", "34.6.1", "182 MB"],
  ["com.tiktok.live", "TikTok LIVE", "34.6.1", "164 MB"],
  ["com.capcut.editor", "CapCut", "12.9.0", "221 MB"],
]) d.prepare("INSERT INTO apps (org_id,package,name,version,created_at) VALUES (?,?,?,?,?)").run(orgId, pkg, nome, ver, now);

d.prepare("DELETE FROM videos WHERE org_id=?").run(orgId);
for (const [titulo, seg] of [["Oferta relógio smart", 1930], ["Kit cozinha 8 peças", 2702]])
  d.prepare("INSERT INTO videos (org_id,title,file,seconds,created_at) VALUES (?,?,?,?,?)").run(orgId, titulo, titulo.toLowerCase().replace(/ /g, "-") + ".mp4", seg, now);

d.prepare("DELETE FROM wallet_entries WHERE org_id=?").run(orgId);
for (const [kind, cents, note, off] of [
  ["recarga", 20000, "Pix", 172800000],
  ["celular", -3990, "loja-01 · mensal", 172800000],
  ["proxy", -1200, "BR · São Paulo", 432000000],
])
  d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)").run(orgId, kind, cents, note, now - off);

console.log("seed ok · login:", email, "· senha: BlackLive#2026");
