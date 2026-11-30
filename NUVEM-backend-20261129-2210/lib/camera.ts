import { db } from "@/lib/db";
import { provedor } from "@/lib/providers";

export type EstadoCamera = "off" | "starting" | "playing" | "error";

/** Enfileira um vídeo no aparelho (máx. 25, como no mercado). */
export function enfileirar(deviceId: number, videoId: number) {
  const d = db();
  const total = (d.prepare("SELECT COUNT(*) c FROM device_videos WHERE device_id=?").get(deviceId) as any).c;
  if (total >= 25) throw new Error("limite de 25 vídeos por celular");
  const pos = (d.prepare("SELECT COALESCE(MAX(posicao),0)+1 p FROM device_videos WHERE device_id=?").get(deviceId) as any).p;
  const v = d.prepare("SELECT tem_som FROM videos WHERE id=?").get(videoId) as any;
  d.prepare("INSERT INTO device_videos (device_id,video_id,posicao,tem_som,created_at) VALUES (?,?,?,?,?)")
    .run(deviceId, videoId, pos, v?.tem_som ?? 1, Date.now());
}

/** Dispara a injeção sem segurar a requisição: estado vira 'starting' e conclui em background. */
export function injetar(deviceId: number, videoId: number, loop: boolean) {
  const d = db();
  const dev = d.prepare("SELECT pad_code FROM devices WHERE id=?").get(deviceId) as any;
  if (!dev) throw new Error("aparelho inexistente");
  const v = d.prepare("SELECT file, tem_som FROM videos WHERE id=?").get(videoId) as any;
  if (!v) throw new Error("vídeo inexistente");

  d.prepare("UPDATE devices SET camera_state='starting', camera_video_id=?, camera_loop=?, camera_started_at=? WHERE id=?")
    .run(videoId, loop ? 1 : 0, Date.now(), deviceId);

  const p = provedor();
  void (async () => {
    try {
      const r = await p.injetarVideo(dev.pad_code, videoId, v.file, loop);
      d.prepare("UPDATE devices SET camera_state=? WHERE id=?").run(r.ok ? "playing" : "error", deviceId);
    } catch {
      d.prepare("UPDATE devices SET camera_state='error' WHERE id=?").run(deviceId);
    }
  })();

  return { avisoSom: v.tem_som ? null : "vídeo sem som: na LIVE vai passar mudo" };
}

export async function parar(deviceId: number) {
  const dev = db().prepare("SELECT pad_code FROM devices WHERE id=?").get(deviceId) as any;
  if (!dev) throw new Error("aparelho inexistente");
  await provedor().pararVideo(dev.pad_code);
  db().prepare("UPDATE devices SET camera_state='off', camera_video_id=NULL WHERE id=?").run(deviceId);
}

export function estado(deviceId: number) {
  const d = db().prepare(
    "SELECT camera_state, camera_video_id, camera_loop, camera_started_at FROM devices WHERE id=?"
  ).get(deviceId) as any;
  if (!d) return null;
  const v = d.camera_video_id
    ? (db().prepare("SELECT id,title,file,segundos,tem_som FROM videos WHERE id=?").get(d.camera_video_id) as any)
    : null;
  return { ...d, video: v };
}
