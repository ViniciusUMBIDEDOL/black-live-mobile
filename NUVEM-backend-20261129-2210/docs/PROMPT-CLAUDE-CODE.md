# Prompt de construção — cole no Claude Code

Você vai construir a plataforma **BlackLiveMobili**: aluguel de celulares Android na nuvem para LIVE commerce (TikTok Shop), com identidade de aparelho própria, multi-provedor e cobrança em real.

Leia antes de escrever código, nesta ordem:
1. `docs/ARQUITETURA-ROBUSTA.md` — arquitetura de destino, topologia, modelo de dados, critérios de aceite
2. `docs/ESPECIFICACAO-PRODUTO.md` — requisitos por tela, estados e diferenciais
3. `docs/IMPLEMENTACAO.md` — o que já existe e não deve ser reescrito
4. `docs/CATALOGO-AUTOMACAO.md` — plataformas e modelos a cobrir

Só abra `docs/referencia/` para conferir cobertura. Não copie texto, nome de tela nem ícone de lá: a especificação manda.

## Regras
- Monorepo pnpm: `apps/web` (Next 15 BFF), `apps/control` (Fastify + Postgres + Redis), `packages/contracts` (zod), `packages/providers` (adapters)
- TypeScript estrito, sem `any` solto, validação com zod na borda
- Toda regra de negócio no `control`; o `web` só orquestra e renderiza
- Nenhum adapter com regra de negócio; contrato único `DeviceProvider`
- Multi-tenant por `org_id` com RLS no Postgres desde o primeiro commit
- Toda ação externa por `job` idempotente (`Idempotency-Key`)
- Streaming em serviço separado com TURN; painel consome SSE de estado
- Teste de integração por adapter com dublê HTTP; teste de carga com k6

## Entregas por fase (não avance sem fechar a anterior)
**F1 — Núcleo**: auth, org, device registry, fingerprint (portar `lib/fingerprint.ts` para `packages/domain`), adapter mock, migrações, CI.
**F2 — Provedor real**: adapter ArmCloud com assinatura HMAC, circuit breaker, reconciliação de estado, criação/销毁 com rollback.
**F3 — Mídia**: upload S3 pré-assinado, ffprobe, fila de injeção, SSE de estado, gateway WebRTC + coturn.
**F4 — Billing**: Pix Asaas, webhook assinado, carteira por lançamento, teto diário, recibo.
**F5 — Operação**: grupos, lote até 16, controle sincronizado, permissões por aparelho, auditoria.
**F6 — API pública**: tokens com hash, escopos, rate limit, docs OpenAPI, webhooks.
**F7 — Escala**: scheduler de custo, segundo provedor, canário, observabilidade completa.

## Diferenciais obrigatórios (não são opcionais)
1. Fingerprint completo e persistente, sem MAC genérico, auditado
2. Teste em R$ em um clique, Pix, sem recarga e sem cartão
3. Injeção de vídeo sem travar a lista, com aviso de áudio
4. API pública e ADB por token desde a v1
5. Dois provedores com failover por flag
6. Custo por aparelho/hora visível no painel
7. Anti-recon em toda rota nova: caminho protegido, limite por IP, cabeçalhos e canário (`docs/ANTI-RECON.md`)

## Definição de pronto
- Fluxo completo por teste e2e: assinar → provisionar → abrir tela → injetar vídeo → encerrar → faturar
- Nenhum endpoint sem teste, nenhum adapter sem dublê
- `docker compose up` sobe web, control, postgres, redis, minio, coturn
- Migração reversível e seed de demonstração
