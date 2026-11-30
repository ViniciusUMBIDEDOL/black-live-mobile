# Colar o login no front (outra máquina)

Três passos. Depois disso o front loga de verdade contra a nossa API e todas as telas podem puxar dados.

## 1. Copie o arquivo
Leve `auth.js` (nesta pasta) para a raiz do front que ficou igual ao alvo.

Ele já aponta para `https://blm.semprefoisua.com.br`. Se o front rodar em outra porta ou domínio, me diga a URL para eu liberar no CORS — hoje já libero `localhost:3000`, `127.0.0.1:5500` e o domínio do painel.

## 2. Ligue no HTML da tela de login
No fim do `<body>` da sua página de login:

```html
<script type="module">
  import { ligarFormulario } from "/auth.js";
  ligarFormulario("form");
</script>
```

Se o formulário tiver outro seletor, troque `"form"`. O campo de e-mail precisa ser `type=email`, `name=email` ou `id=email`; a senha, `type=password`. Um elemento com `class="erro"` recebe a mensagem de falha.

## 3. Proteja as telas
Em cada página do painel:

```html
<script type="module">
  import { exigirLogin, api } from "/auth.js";
  await exigirLogin();

  // exemplo de tela real
  const r = await api("/api/devices");
  const { devices } = await r.json();
  // desenhe os cartões com os dados
</script>
```

## Regras
- Toda chamada protegida usa `api("/api/...")` — ela já põe o Bearer e trata 401
- Login e senha nunca ficam no JS; só o token, no `localStorage`
- `sair()` limpa o token e volta para a tela de login
- Se o front for abrir em outro domínio, use HTTPS nos dois lados

## Endpoints por tela
`/api/devices`, `/api/devices/:id`, `/api/devices/:id/camera`, `/api/videos`, `/api/apps`, `/api/automacoes`, `/api/proxy`, `/api/amostras`, `/api/traducao`, `/api/central`, `/api/grupo-vip`, `/api/afiliados`, `/api/members`, `/api/seguranca`, `/api/configuracoes`, `/api/acesso-privado`, `/api/wallet`, `/api/tokens`.
