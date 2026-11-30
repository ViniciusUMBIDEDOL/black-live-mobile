const API = "https://blm.semprefoisua.com.br";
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
  if (!r.ok) throw new Error(r.status === 401 ? "E-mail ou senha inválidos." : "Falha ao entrar. Tente de novo.");
  const d = await r.json();
  localStorage.setItem(CHAVE, d.token);
  return d.conta;
}

export function sair() {
  localStorage.removeItem(CHAVE);
  location.href = "/";
}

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

export async function exigirLogin() {
  const d = await me().catch(() => null);
  if (!d) { location.href = "/?entrar=1"; return null; }
  return d;
}

function modal() {
  let m = document.getElementById("blm-login");
  if (m) return m;
  m = document.createElement("div");
  m.id = "blm-login";
  m.className = "blm-modal";
  m.innerHTML = `
    <div class="blm-modal__box" role="dialog" aria-modal="true" aria-labelledby="blm-login-t">
      <button class="blm-modal__x" aria-label="Fechar">✕</button>
      <h2 id="blm-login-t">Entrar na sua conta</h2>
      <p class="blm-modal__sub">Mesma conta do painel. Se ainda não tem, faça o teste de 2 dias.</p>
      <form>
        <label>E-mail<input type="email" name="email" autocomplete="username" required></label>
        <label>Senha<input type="password" name="password" autocomplete="current-password" required></label>
        <p class="blm-erro" role="alert"></p>
        <button class="btn btn--pink btn--lg" type="submit">Entrar</button>
      </form>
      <p class="blm-modal__foot">Esqueceu a senha? <a href="/ajuda">Fale com o atendimento</a>.</p>
    </div>`;
  document.body.appendChild(m);
  const fechar = () => m.classList.remove("aberto");
  m.querySelector(".blm-modal__x").onclick = fechar;
  m.onclick = (e) => { if (e.target === m) fechar(); };
  document.addEventListener("keydown", (e) => e.key === "Escape" && fechar());
  m.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const erro = m.querySelector(".blm-erro");
    const b = m.querySelector("button[type=submit]");
    erro.textContent = ""; b.disabled = true;
    try {
      await login(e.target.email.value.trim(), e.target.password.value);
      location.href = location.port === "5501" ? API + "/painel" : "/painel";
    } catch (err) {
      erro.textContent = err.message;
      b.disabled = false;
    }
  };
  return m;
}

export function abrirLogin() {
  modal().classList.add("aberto");
  setTimeout(() => document.querySelector("#blm-login input[type=email]")?.focus(), 60);
}

/** liga todo [data-action=login] e abre automático com ?entrar=1 */
export function ligarBotoes() {
  document.querySelectorAll('[data-action="login"]').forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); abrirLogin(); });
  });
  if (new URLSearchParams(location.search).get("entrar")) abrirLogin();
}
