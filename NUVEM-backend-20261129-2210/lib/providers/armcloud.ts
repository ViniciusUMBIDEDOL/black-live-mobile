import crypto from "node:crypto";
import type { Device, DeviceProvider, InjectResult } from "./types";
import type { Fingerprint } from "@/lib/fingerprint";

/**
 * Adapter ArmCloud/VSPhone (OpenAPI assinada).
 * Requer ARMCLOUD_AK e ARMCLOUD_SK. Enquanto as chaves não existem, o registry
 * cai no provedor mock.
 */
export class ArmCloudProvider implements DeviceProvider {
  nome = "armcloud";
  private base = process.env.ARMCLOUD_BASE || "https://api.vsphone.com";
  private host = new URL(this.base).host;
  private ak = process.env.ARMCLOUD_AK || "";
  private sk = process.env.ARMCLOUD_SK || "";

  private assinar(method: string, caminho: string, corpo: string) {
    const agora = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    const sha = crypto.createHash("sha256").update(corpo).digest("hex");
    const canonico = [
      method,
      caminho,
      "",
      "content-type:application/json",
      `host:${this.host}`,
      `x-content-sha256:${sha}`,
      `x-date:${agora}`,
      "",
      "content-type;host;x-content-sha256;x-date",
      sha,
    ].join("\n");
    const assinatura = crypto.createHmac("sha256", this.sk).update(canonico).digest("hex");
    return {
      "x-date": agora,
      "x-host": this.host,
      "Content-Type": "application/json",
      "x-content-sha256": sha,
      authorization: `HMAC-SHA256 Credential=${this.ak}, SignedHeaders=content-type;host;x-content-sha256;x-date, Signature=${assinatura}`,
    };
  }

  private async chamar(acao: string, dados: Record<string, unknown>) {
    const corpo = JSON.stringify(dados);
    const caminho = `/vsphone/api/padApi/${acao}`;
    const r = await fetch(this.base + caminho, {
      method: "POST",
      headers: this.assinar("POST", caminho, corpo),
      body: corpo,
    });
    const texto = await r.text();
    let json: any = {};
    try { json = JSON.parse(texto); } catch { /* texto puro */ }
    if (!r.ok || (json?.code && json.code !== 200)) {
      throw new Error(`armcloud ${acao}: ${r.status} ${json?.msg || texto.slice(0, 160)}`);
    }
    return json?.data ?? json;
  }

  private propsDa(f: Fingerprint) {
    return {
      "ro.product.model": f.modelo,
      "ro.product.brand": f.fabricante,
      "ro.build.version.release": f.android,
      "ro.build.display.id": f.build,
      "ro.sf.lcd_density": String(f.densidade),
      "ro.product.name": f.codename,
      "gsm.sim.operator.alpha": f.operadora,
      "persist.sys.locale": f.locale,
      "persist.sys.timezone": f.timezone,
    };
  }

  async criar(_org: number, f: Fingerprint, proxy?: string | null): Promise<Device> {
    const data: any = await this.chamar("createMoneyOrder", {
      androidVersionName: f.android,
      goodNum: 1,
      countryCode: "BR",
      autoRenew: false,
    });
    const pad = data?.padCodes?.[0] || data?.padCode;
    if (!pad) throw new Error("armcloud: resposta sem padCode");
    await this.chamar("updatePadAndroidProp", { padCodes: [pad], androidProp: this.propsDa(f) });
    if (proxy) await this.chamar("setWifiList", { padCodes: [pad], proxy });
    return { pad_code: pad, status: "ready", fingerprint: f, proxy: proxy ?? null };
  }

  async iniciar(pad: string) { await this.chamar("restart", { padCodes: [pad] }); }
  async parar(pad: string) { await this.chamar("reset", { padCodes: [pad] }); }
  async destruir(pad: string) { await this.chamar("reset", { padCodes: [pad] }); }

  /** Injeção no provedor ainda depende do SDK cliente; aqui registramos o pedido. */
  async injetarVideo(pad: string, videoId: number, arquivo: string, _loop: boolean): Promise<InjectResult> {
    try {
      await this.chamar("injectVideoStream", { padCodes: [pad], videoId, url: arquivo });
      return { ok: true, detail: "injetado via armcloud" };
    } catch (e: any) {
      return { ok: false, detail: e.message };
    }
  }

  async pararVideo(pad: string): Promise<void> {
    await this.chamar("stopInjectVideoStream", { padCodes: [pad] }).catch(() => {});
  }

  async adb(pad: string, comando: string) {
    const data: any = await this.chamar("executeAdbCommand", { padCodes: [pad], command: comando });
    return { code: 0, saida: typeof data === "string" ? data : JSON.stringify(data) };
  }
}
