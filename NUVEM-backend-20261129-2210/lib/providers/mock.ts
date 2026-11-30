import crypto from "node:crypto";
import type { Device, DeviceProvider, InjectResult } from "./types";
import type { Fingerprint } from "@/lib/fingerprint";
import { db } from "@/lib/db";

/**
 * Provedor local: simula o ciclo de vida e grava a injeção no banco.
 * Serve para rodar tudo sem chave e como dublê nos testes.
 */
export class MockProvider implements DeviceProvider {
  nome = "mock";

  async criar(org: number, f: Fingerprint): Promise<Device> {
    const pad = "BLM" + crypto.randomBytes(4).toString("hex").toUpperCase();
    await new Promise((r) => setTimeout(r, 1200));
    return { pad_code: pad, status: "ready", fingerprint: f, proxy: null };
  }

  async iniciar(pad: string) {
    db().prepare("UPDATE devices SET status='running' WHERE pad_code=?").run(pad);
  }

  async parar(pad: string) {
    db().prepare("UPDATE devices SET status='stopped', camera_state='off' WHERE pad_code=?").run(pad);
  }

  async destruir(pad: string) {
    db().prepare("DELETE FROM devices WHERE pad_code=?").run(pad);
  }

  async injetarVideo(pad: string, videoId: number, _arquivo: string, loop: boolean): Promise<InjectResult> {
    db().prepare(
      "UPDATE devices SET camera_state='playing', camera_video_id=?, camera_loop=?, camera_started_at=? WHERE pad_code=?"
    ).run(videoId, loop ? 1 : 0, Date.now(), pad);
    return { ok: true, detail: "injeção iniciada (mock)" };
  }

  async pararVideo(pad: string) {
    db().prepare("UPDATE devices SET camera_state='off', camera_video_id=NULL WHERE pad_code=?").run(pad);
  }

  async adb(_pad: string, comando: string) {
    if (comando.includes("getprop")) {
      const d = db().prepare("SELECT fingerprint_json FROM devices WHERE pad_code=?").get(_pad) as any;
      const f = d ? JSON.parse(d.fingerprint_json) : {};
      return { code: 0, saida: `[ro.product.model]: [${f.modelo ?? "?"}]\n[ro.build.version.release]: [${f.android ?? "?"}]` };
    }
    return { code: 0, saida: `ok (mock): ${comando}` };
  }
}
