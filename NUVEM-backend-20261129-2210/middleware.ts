import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/const";

const PROTEGIDAS = [
  "/painel", "/celulares", "/videos", "/tarefas", "/apps", "/proxy", "/amostras",
  "/traducao", "/central", "/grupo-vip", "/carteira", "/alugar", "/afiliados",
  "/equipe", "/ajuda", "/config", "/lote", "/links", "/tokens", "/seguranca",
  "/conta", "/assinatura", "/dispositivo", "/anti-recon", "/configuracoes", "/acesso-privado",
];

const PATHS_BLOQUEADOS = [
  "/.env", "/.git", "/wp-admin", "/wp-login.php", "/xmlrpc.php", "/phpmyadmin",
  "/admin.php", "/vendor/phpunit", "/server-status", "/.aws", "/docker-compose.yml",
  "/backup.zip", "/db.sql", "/config.json", "/actuator",
];

const UA_FERRAMENTA = /curl|wget|python-requests|aiohttp|httpx|nmap|sqlmap|nikto|nuclei|gobuster|ffuf|feroxbuster|masscan|zgrab|httpie|go-http-client|libwww|scrapy/i;

const janelas = new Map<string, number[]>();
const LIMITE = 300;
const JANELA_MS = 60_000;

function estourou(ip: string) {
  const agora = Date.now();
  const vivas = (janelas.get(ip) || []).filter((t) => agora - t < JANELA_MS);
  vivas.push(agora);
  janelas.set(ip, vivas);
  if (janelas.size > 5000) {
    for (const [k, v] of janelas) if (!v.some((t) => agora - t < JANELA_MS)) janelas.delete(k);
  }
  return vivas.length > LIMITE;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  if (pathname.startsWith("/__canary")) {
    const r = NextResponse.json({ ok: true, token: crypto.randomUUID(), at: Date.now() });
    r.headers.set("x-blm-canary", "1");
    r.headers.set("x-robots-tag", "noindex");
    return r;
  }

  if (PATHS_BLOQUEADOS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return new NextResponse("protegido", { status: 403, headers: { "x-blm-block": "path", "x-robots-tag": "noindex" } });
  }

  if (estourou(ip)) {
    return new NextResponse(JSON.stringify({ error: "muitas requisições" }), {
      status: 429,
      headers: { "content-type": "application/json", "retry-after": "60", "x-blm-block": "rate" },
    });
  }

  const temSessao = Boolean(req.cookies.get(COOKIE)?.value);
  if (pathname === "/login" && temSessao) return NextResponse.redirect(new URL("/painel", req.url));
  if (PROTEGIDAS.some((p) => pathname === p || pathname.startsWith(p + "/")) && !temSessao) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  const ua = req.headers.get("user-agent") || "";

  res.headers.set("x-frame-options", "DENY");
  res.headers.set("x-content-type-options", "nosniff");
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  res.headers.set("permissions-policy", "geolocation=(), microphone=(), camera=()");
  res.headers.set("cross-origin-opener-policy", "same-origin");
  res.headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  res.headers.set(
    "content-security-policy",
    "default-src 'self'; img-src 'self' data: https:; media-src 'self' blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self' https: wss:; frame-ancestors 'none'; base-uri 'self'"
  );
  res.headers.set("x-blm-trace", crypto.randomUUID().slice(0, 8));
  if (UA_FERRAMENTA.test(ua)) res.headers.set("x-blm-tool", "1");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|img/).*)"],
};
