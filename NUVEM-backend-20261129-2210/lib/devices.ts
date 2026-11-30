import { db } from "@/lib/db";
import { gerarFingerprint } from "@/lib/fingerprint";
import { provedor } from "@/lib/providers";

export type CriarOpts = { label?: string; pais?: string; proxy?: string | null };

/** Cria um aparelho com fingerprint único e persistente. */
export async function criarDevice(orgId: number, opts: CriarOpts = {}) {
  const d = db();
  const seed = `${orgId}:${Date.now()}:${Math.random()}`;
  const fp = gerarFingerprint(seed, opts.pais || "BR");

  const p = provedor();
  const remoto = await p.criar(orgId, fp, opts.proxy ?? null);

  const info = d.prepare(
    `INSERT INTO devices (org_id,pad_code,label,model,android,region,proxy,status,provider,fingerprint_json,created_at,last_seen)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
  ).run(
    orgId,
    remoto.pad_code,
    opts.label || `Celular ${fp.modelo}`,
    fp.modelo,
    fp.android,
    opts.pais || "BR",
    opts.proxy ?? null,
    "ready",
    p.nome,
    JSON.stringify(fp),
    Date.now(),
    Date.now()
  );
  return { id: Number(info.lastInsertRowid), pad_code: remoto.pad_code, fingerprint: fp };
}

export function deviceComFingerprint(orgId: number, id: number) {
  const row = db().prepare("SELECT * FROM devices WHERE id=? AND org_id=?").get(id, orgId) as any;
  if (!row) return null;
  return { ...row, fingerprint: row.fingerprint_json ? JSON.parse(row.fingerprint_json) : null };
}

export function tocar(pad: string) {
  db().prepare("UPDATE devices SET last_seen=? WHERE pad_code=?").run(Date.now(), pad);
}
