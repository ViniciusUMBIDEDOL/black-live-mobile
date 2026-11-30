# Backend NUVEM — como subir

Projeto Next.js completo (app + API + banco SQLite). Rode com Node 20+.

## 1. Instalar
```
npm install
cp .env.example .env
```
Edite o `.env`: troque `BLM_SECRET` por 32+ caracteres aleatórios e ajuste `PORT`.

## 2. Criar e popular o banco
O banco é criado sozinho no primeiro acesso (migrações automáticas).
Para já ter a conta de trabalho:
```
npm run seed
```
Credenciais padrão: `dvs@blacklive.app` / `BlackLive#2026` (troque depois).

## 3. Rodar
```
npm run build
npm start
```
Sobe em `http://localhost:8800` (ou no `PORT` do `.env`).

## 4. Produção
Use `docs/IMPLANTACAO.md` (systemd, Nginx, TLS, WAF, backup). Em resumo:
- serviço systemd com `ExecStart` no `node_modules/next/dist/bin/next start`
- Nginx com proxy para `127.0.0.1:8800`
- Certbot para TLS
- backup diário do `data/blm.db`

## O que já funciona
Login com senha hash, sessão assinada, multiusuário por organização, aparelhos, vídeos, apps, automações, proxy, amostras, tradução, central da LIVE, VIP, afiliados, equipe, segurança/2FA, configurações, acesso privado, API com Bearer, anti-recon.

## O que depende de chave
`ARMCLOUD_AK/SK` para aparelho real e gateway Pix para baixa automática.

## Estrutura
- `app/(panel)/` telas do painel
- `app/api/` rotas
- `lib/` banco, auth, fingerprint, catálogos
- `docs/` especificação, arquitetura, anti-recon, implantação
- `public/landing/` landing de vendas (raiz)
