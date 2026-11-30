import crypto from "node:crypto";
import { db } from "@/lib/db";

const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function gerarSegredo(bytes = 20) {
  const b = crypto.randomBytes(bytes);
  let s = "";
  for (let i = 0; i < b.length; i++) s += ALFABETO[b[i] % 32];
  return s;
}

function base32Decode(segredo: string) {
  let bits = 0, valor = 0;
  const saida: number[] = [];
  for (const ch of segredo.replace(/=+$/, "").toUpperCase()) {
    const idx = ALFABETO.indexOf(ch);
    if (idx === -1) continue;
    valor = (valor << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      saida.push((valor >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(saida);
}

export function codigoAtual(segredo: string, passo = 30, t = Date.now()) {
  const contador = Math.floor(t / 1000 / passo);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(contador / 2 ** 32), 0);
  buf.writeUInt32BE(contador % 2 ** 32, 4);
  const h = crypto.createHmac("sha1", base32Decode(segredo)).update(buf).digest();
  const offset = h[h.length - 1] & 0xf;
  const bin = ((h[offset] & 0x7f) << 24) | (h[offset + 1] << 16) | (h[offset + 2] << 8) | h[offset + 3];
  return String(bin % 1_000_000).padStart(6, "0");
}

export function conferir(segredo: string, codigo: string, janela = 1) {
  for (let i = -janela; i <= janela; i++) {
    if (codigoAtual(segredo, 30, Date.now() + i * 30_000) === codigo.trim()) return true;
  }
  return false;
}

export function otpauth(segredo: string, conta: string) {
  return `otpauth://totp/BlackLiveMobili:${encodeURIComponent(conta)}?secret=${segredo}&issuer=BlackLiveMobili&algorithm=SHA1&digits=6&period=30`;
}

export function registrarSessao(accountId: number, ua: string, ip: string, lembrar: boolean) {
  db().prepare("INSERT INTO sessoes (account_id,ua,ip,criado_em,visto_em,lembrar) VALUES (?,?,?,?,?,?)")
    .run(accountId, ua.slice(0, 200), ip, Date.now(), Date.now(), lembrar ? 1 : 0);
}
