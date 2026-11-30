# NUVEM — pacote de construção

Plataforma de celular na nuvem para LIVE commerce. Este pacote contém o código que já roda e o dossiê completo para finalizar no Claude Code.

## Comece por aqui
1. Abra `docs/README-PACOTE.md` (ordem de leitura e regras de redação).
2. Cole `docs/PROMPT-CLAUDE-CODE.md` no Claude Code como instrução de execução.
3. Siga as fases F1 a F7; não avance sem fechar os critérios de aceite.
4. Implantação: `docs/IMPLANTACAO.md`. Segurança: `docs/ANTI-RECON.md`.

## O que já está pronto e testado
Landing, painel com 30 telas, autenticação com sessão, fingerprint único e persistente (IMEI com Luhn, MAC, BSSID, serial, GPS), camada de provedores com dois adapters, injeção de vídeo assíncrona com validação de áudio e cota, checkout Pix de um clique com BR Code válido, API pública e ADB por token, automações com fila e log, catálogo de apps, proxy, amostras, tradução, Central da LIVE, Grupo VIP, afiliados, equipe com permissões, 2FA TOTP, exclusão de conta, guias e módulo anti-recon.

## Como rodar local
```bash
npm ci
npm run build
npm start          # porta 8800
bash scripts/smoke.sh
```

## Variáveis
`BLM_SECRET`, `BLM_DATA_DIR`, `BLM_MEDIA_DIR`, `BLM_PROVIDER` (`mock` ou `armcloud`), `ARMCLOUD_AK`, `ARMCLOUD_SK`, `BLM_PIX_KEY`.

## Estrutura
- `app/` — rotas e telas (Next 15, App Router)
- `lib/` — banco, auth, fingerprint, provedores, câmera, TOTP, Pix
- `docs/` — normativos, implantação, anti-recon e `referencia/` (capturas e textos do estudo)
- `scripts/` — smoke test, seed e schema

## Ressalvas
- Provedor de aparelho e gateway Pix exigem chave própria para operar de verdade.
- O adapter `armcloud` está escrito sobre a OpenAPI documentada; validar nomes de ação na primeira execução com chave.
- `docs/referencia/` serve para conferir cobertura, não para copiar texto.
