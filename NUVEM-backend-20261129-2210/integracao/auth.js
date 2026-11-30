/**
 * Conector de login do Black Live Mobili.
 * Cole este arquivo na pasta do front e importe em <script type="module" src="/auth.js"></script>
 *
 * Ajuste só a primeira linha: a base da API.
 */
export const API = "https://blm.semprefoisua.com.br";
const CHAVE = "blm_token";

export const getToken = () => localStorage.getItem(CHAVE);
export const logado = () => !!getToken();

export async function login(email, senha) {
  const r = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: senha }),
  });
  if (!r.ok) throw new Error(r.status === 401 ? "E-mail ou senha inválidos." : "Falha ao entrar.");
  const d = await r.json();
  localStorage.setItem(CHAVE, d.token);
  return d.conta;
}

export function sair() {
  localStorage.removeItem(CHAVE);
  location.href = "/login.html";
}

/** fetch autenticado; em 401 manda para o login */
export async function api(caminho, opcoes = {}) {
  const r = await fetch(`${API}${caminho}`, {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      ...(opcoes.headers || {}),
      Authorization: `Bearer ${getToken()}`,
    },
  });
  if (r.status === 401) { sair(); throw new Error("sessão expirada"); }
  return r;
}

export async function me() {
  if (!logado()) return null;
  const r = await api("/api/me");
  return r.ok ? r.json() : null;
}

/** protege uma página: sem sessão válida vai para o login */
export async function exigirLogin() {
  const d = await me().catch(() => null);
  if (!d) { location.href = "/login.html"; return null; }
  return d;
}

/** liga o formulário de login já existente na página */
export function ligarFormulario(seletorForm) {
  const f = document.querySelector(seletorForm);
  if (!f) return;
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = f.querySelector('[type=email], [name=email], #email')?.value?.trim();
    const senha = f.querySelector('[type=password], [name=password], #password')?.value;
    const erro = f.querySelector(".erro, [data-erro]");
    try {
      const conta = await login(email, senha);
      location.href = `/painel.html?ola=${encodeURIComponent(conta?.nome || "")}`;
    } catch (err) {
      if (erro) erro.textContent = err.message;
    }
  });
}
