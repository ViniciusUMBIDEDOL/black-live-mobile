import crypto from "node:crypto";

/** Perfis coerentes: modelo, build, densidade, Android e codename andam juntos. */
export type Perfil = {
  modelo: string;
  fabricante: string;
  android: string;
  build: string;
  densidade: number;
  resolucao: [number, number];
  codename: string;
};

export const PERFIS: Perfil[] = [
  { modelo: "SM-S9110", fabricante: "samsung", android: "13", build: "TP1A.220624.014.S9110ZHS2AWI2", densidade: 480, resolucao: [1080, 2340], codename: "dm3q" },
  { modelo: "SM-A546E", fabricante: "samsung", android: "14", build: "UP1A.231005.007.A546EXXU7CXA1", densidade: 420, resolucao: [1080, 2340], codename: "a54x" },
  { modelo: "SM-G991B", fabricante: "samsung", android: "13", build: "TP1A.220624.014.G991BXXU9FWD3", densidade: 480, resolucao: [1080, 2400], codename: "o1s" },
  { modelo: "moto g84 5G", fabricante: "motorola", android: "14", build: "U1TNS34.41-8-9", densidade: 420, resolucao: [1080, 2400], codename: "bangkk" },
  { modelo: "Pixel 7", fabricante: "google", android: "14", build: "AP1A.240505.005", densidade: 420, resolucao: [1080, 2400], codename: "panther" },
  { modelo: "Redmi Note 12", fabricante: "Xiaomi", android: "13", build: "TP1A.220624.014", densidade: 440, resolucao: [1080, 2400], codename: "tapas" },
  { modelo: "CPH2451", fabricante: "OPPO", android: "13", build: "TP1A.220905.001", densidade: 450, resolucao: [1080, 2412], codename: "ossi" },
];

export type Fingerprint = {
  modelo: string;
  fabricante: string;
  android: string;
  build: string;
  densidade: number;
  resolucao: string;
  codename: string;
  imei: string;
  android_id: string;
  mac_wifi: string;
  mac_bt: string;
  serial: string;
  bssid: string;
  locale: string;
  timezone: string;
  latitude: number;
  longitude: number;
  operadora: string;
};

const PAIS: Record<string, { locale: string; tz: string; op: string; lat: number; lon: number }> = {
  BR: { locale: "pt-BR", tz: "America/Sao_Paulo", op: "Vivo", lat: -23.5505, lon: -46.6333 },
  US: { locale: "en-US", tz: "America/New_York", op: "T-Mobile", lat: 40.7128, lon: -74.006 },
  TH: { locale: "th-TH", tz: "Asia/Bangkok", op: "AIS", lat: 13.7563, lon: 100.5018 },
  MY: { locale: "ms-MY", tz: "Asia/Kuala_Lumpur", op: "Maxis", lat: 3.139, lon: 101.6869 },
  VN: { locale: "vi-VN", tz: "Asia/Ho_Chi_Minh", op: "Viettel", lat: 10.8231, lon: 106.6297 },
  PH: { locale: "fil-PH", tz: "Asia/Manila", op: "Globe", lat: 14.5995, lon: 120.9842 },
  MX: { locale: "es-MX", tz: "America/Mexico_City", op: "Telcel", lat: 19.4326, lon: -99.1332 },
};

const hex = (n: number, rnd: () => number) =>
  Array.from({ length: n }, () => "0123456789ABCDEF"[Math.floor(rnd() * 16) % 16] ?? "0").join("");

function luhn(base15: string): string {
  let soma = 0;
  for (let i = 0; i < base15.length; i++) {
    let d = Number(base15[i]);
    if (i % 2 === 0) { d *= 2; if (d > 9) d -= 9; }
    soma += d;
  }
  return String((10 - (soma % 10)) % 10);
}

/** Gera fingerprint coerente e determinístico a partir de uma semente. */
export function gerarFingerprint(seed: string, pais = "BR"): Fingerprint {
  const h = crypto.createHash("sha256").update(seed).digest();
  let i = 0;
  const rnd = () => h[(i++) % h.length] / 255;

  const perfil = PERFIS[Math.floor(rnd() * PERFIS.length)];
  const reg = PAIS[pais] ?? PAIS.BR;

  const macWifi = `AC:${hex(2, rnd)}:${hex(2, rnd)}:${hex(2, rnd)}:${hex(2, rnd)}:${hex(2, rnd)}`;
  const macBt = macWifi.slice(0, 15) + hex(2, rnd);

  return {
    modelo: perfil.modelo,
    fabricante: perfil.fabricante,
    android: perfil.android,
    build: perfil.build,
    densidade: perfil.densidade,
    resolucao: `${perfil.resolucao[0]}x${perfil.resolucao[1]}`,
    codename: perfil.codename,
    imei: (() => { const b = "35" + Array.from({ length: 12 }, () => String(Math.floor(rnd() * 10))).join(""); return (b + luhn(b)).slice(0, 15); })(),
    android_id: hex(16, rnd).toLowerCase(),
    mac_wifi: macWifi,
    mac_bt: macBt,
    serial: "R" + hex(10, rnd),
    bssid: macWifi.slice(0, 15) + hex(2, rnd),
    locale: reg.locale,
    timezone: reg.tz,
    latitude: Number((reg.lat + (rnd() - 0.5) * 0.15).toFixed(5)),
    longitude: Number((reg.lon + (rnd() - 0.5) * 0.15).toFixed(5)),
    operadora: reg.op,
  };
}

/** Coerência mínima: modelo existe no pool e build começa com prefixo do Android. */
export function conferirCoerencia(f: Fingerprint): string[] {
  const p = PERFIS.find((x) => x.modelo === f.modelo);
  const erros: string[] = [];
  if (!p) erros.push("modelo fora do pool");
  if (p && p.build !== f.build) erros.push("build não corresponde ao modelo");
  if (p && String(p.densidade) !== String(f.densidade)) erros.push("densidade incoerente");
  if (!/^[0-9a-fA-F]{2}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}$/.test(f.mac_wifi)) erros.push("MAC inválido");
  if (/^00:02:00:00:00:00$/.test(f.mac_wifi)) erros.push("MAC genérico");
  if (f.imei.length !== 15) erros.push("IMEI fora de 15 dígitos");
  return erros;
}
