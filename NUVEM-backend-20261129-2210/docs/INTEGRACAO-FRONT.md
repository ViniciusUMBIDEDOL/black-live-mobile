# Ligar um front externo ao nosso backend

O front que você está montando (cópia fiel) usa a API real daqui. Login, sessão e dados vêm deste app; o front só desenha.

## 1. Liberar a origem do front
No `.env` do servidor:

```
FRONT_ORIGINS=https://seu-front.exemplo,http://localhost:5500
```

Reinicie: `systemctl --user restart blm-site`. Origens liberadas de fábrica: `https://blm.semprefoisua.com.br`, `http://localhost:3000` e `http://127.0.0.1:5500`.

## 2. Chamar o login
```js
const r = await fetch("https://blm.semprefoisua.com.br/api/auth/login", {
  method: "POST",
  credentials: "include",              // mantém o cookie no domínio do backend
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
if (!r.ok) throw new Error("credenciais");
const { token } = await r.json();
localStorage.setItem("blm_token", token);
```

## 3. Usar o token nas chamadas
```js
fetch("https://blm.semprefoisua.com.br/api/devices", {
  headers: { Authorization: `Bearer ${localStorage.getItem("blm_token")}` },
});
```

Todas as rotas aceitam `Authorization: Bearer <token>` e também o cookie de sessão.

## 4. Rotas úteis para montar as telas
`/api/me`, `/api/devices`, `/api/devices/:id`, `/api/devices/:id/camera`, `/api/wallet`, `/api/videos`, `/api/apps`, `/api/automacoes`, `/api/proxy`, `/api/amostras`, `/api/traducao`, `/api/central`, `/api/grupo-vip`, `/api/afiliados`, `/api/members`, `/api/seguranca`, `/api/configuracoes`, `/api/acesso-privado`, `/api/tokens`.

## 5. Checklist
- `credentials: "include"` no login
- `Authorization` em toda chamada protegida
- 401 = token vencido: mandar para a tela de login
- Não embutir a senha nem a `BLM_SECRET` no front

## 6. Se o front servir em outro domínio
Cookie cross-site exige `SameSite=None; Secure` — já é aplicado quando a origem não é o domínio do painel. Use HTTPS nos dois lados.
