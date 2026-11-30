import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { current } from "@/lib/session";

const run = promisify(execFile);
const COTA_BYTES = 20 * 1024 * 1024 * 1024; // 20 GB

export async function POST(req: Request) {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const arquivo = form?.get("arquivo");
  const titulo = String(form?.get("titulo") || "").trim();
  if (!(arquivo instanceof File) || !arquivo.size) return NextResponse.json({ error: "envie um arquivo" }, { status: 400 });

  const d = db();
  const usado = (d.prepare("SELECT COALESCE(SUM(bytes),0) b FROM videos WHERE org_id=?").get(c.org.id) as any).b;
  if (usado + arquivo.size > COTA_BYTES) return NextResponse.json({ error: "cota de 20 GB estourada" }, { status: 413 });

  const dir = process.env.BLM_MEDIA_DIR || path.join(process.cwd(), "data", "media");
  await fs.mkdir(dir, { recursive: true });
  const nome = `${Date.now()}-${arquivo.name.replace(/[^\w.\-]+/g, "_")}`;
  const destino = path.join(dir, nome);
  await fs.writeFile(destino, Buffer.from(await arquivo.arrayBuffer()));

  let segundos = 0;
  let temSom = 1;
  try {
    const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", destino]);
    const meta = JSON.parse(stdout || "{}");
    segundos = Math.round(Number(meta?.format?.duration || 0));
    const temAudio = (meta?.streams || []).some((s: any) => s.codec_type === "audio");
    temSom = temAudio ? 1 : 0;
  } catch {
    temSom = 0;
  }

  const info = d.prepare(
    "INSERT INTO videos (org_id,title,file,seconds,segundos,tem_som,bytes,created_at) VALUES (?,?,?,?,?,?,?,?)"
  ).run(c.org.id, titulo || arquivo.name, nome, segundos, segundos, temSom, arquivo.size, Date.now());

  return NextResponse.json({
    ok: true,
    id: Number(info.lastInsertRowid),
    segundos,
    tem_som: !!temSom,
    aviso: temSom ? null : "o vídeo não tem áudio: na LIVE ele passaria mudo",
    usado_bytes: usado + arquivo.size,
    cota_bytes: COTA_BYTES,
  }, { status: 201 });
}
