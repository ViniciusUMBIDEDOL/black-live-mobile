import type { DeviceProvider } from "./types";
import { MockProvider } from "./mock";
import { ArmCloudProvider } from "./armcloud";

const REGISTRO: Record<string, () => DeviceProvider> = {
  mock: () => new MockProvider(),
  armcloud: () => new ArmCloudProvider(),
};

/** Provedor ativo: BLM_PROVIDER (mock por padrão; armcloud se houver chaves). */
export function provedor(): DeviceProvider {
  const escolhido =
    process.env.BLM_PROVIDER ||
    (process.env.ARMCLOUD_AK && process.env.ARMCLOUD_SK ? "armcloud" : "mock");
  const f = REGISTRO[escolhido];
  if (!f) throw new Error(`provedor desconhecido: ${escolhido}`);
  return f();
}

export type { DeviceProvider } from "./types";
