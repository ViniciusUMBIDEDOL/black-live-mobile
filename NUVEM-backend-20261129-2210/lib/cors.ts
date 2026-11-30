const PADRAO = [
  "https://blm.semprefoisua.com.br",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://127.0.0.1:5501",
  "http://localhost:5501",
];

export function origensPermitidas() {
  const extra = (process.env.FRONT_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  return [...PADRAO, ...extra];
}

export function cors(req: Request) {
  const origem = req.headers.get("origin") || "";
  const ok = origensPermitidas().includes(origem);
  const h: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ok) {
    h["Access-Control-Allow-Origin"] = origem;
    h["Access-Control-Allow-Credentials"] = "true";
  }
  return h;
}

export function preflight(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}
