import type { Fingerprint } from "@/lib/fingerprint";

export type Device = {
  pad_code: string;
  status: "provisioning" | "ready" | "running" | "stopped" | "error";
  fingerprint: Fingerprint;
  proxy?: string | null;
};

export type InjectResult = { ok: boolean; detail?: string };

/** Contrato que todo provedor de cloud phone precisa cumprir. */
export interface DeviceProvider {
  nome: string;
  criar(org: number, fingerprint: Fingerprint, proxy?: string | null): Promise<Device>;
  iniciar(pad: string): Promise<void>;
  parar(pad: string): Promise<void>;
  destruir(pad: string): Promise<void>;
  injetarVideo(pad: string, videoId: number, arquivo: string, loop: boolean): Promise<InjectResult>;
  pararVideo(pad: string): Promise<void>;
  adb(pad: string, comando: string): Promise<{ code: number; saida: string }>;
}
