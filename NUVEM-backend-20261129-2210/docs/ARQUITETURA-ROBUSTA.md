# Arquitetura robusta — BlackLiveMobili

Documento de engenharia para construção no Claude Code. Descreve o alvo técnico, não o estado atual. Ordem de grandeza: produto que aguenta milhares de aparelhos, vários provedores e time.

## Princípios
1. Nada de regra de negócio dentro de adapter de provedor.
2. Todo aparelho tem identidade lógica própria (registry) que sobrevive à troca de provedor.
3. Streaming separado do control plane: queda de viewer não derruba Android; queda de Android não derruba o painel.
4. Injeção de vídeo e automação são filas com estado auditável, nunca requisição síncrona.
5. Custo por aparelho visível em tempo real — sem isso a margem some.
6. Todo efeito externo é idempotente por chave.

## Topologia
```
edge (Cloudflare) → web (Next, BFF) → control-plane (API) → [provider adapters] → devices
                          │                    │
                          │                    ├── scheduler (alocação, teto, região)
                          │                    ├── media-gateway (WebRTC + TURN)
                          │                    ├── jobs (inject, adb, install, batch)
                          │                    ├── billing (pix/cartão, medição, teto)
                          │                    └── audit (append-only)
                          └── sse/websocket (estado ao vivo no painel)
```

- `web`: só BFF, sem regra. Render, sessão, proxy autenticado das APIs internas.
- `control-plane`: dono do estado. Postgres + Redis (fila/lock) + S3 (vídeos) + ClickHouse (métricas de sessão).
- `media-gateway`: sessão WebRTC por aparelho, TURN coturn, gravação opcional, reconexão.
- `scheduler`: escolhe provedor/região por custo, estoque e fidelidade; aplica teto diário.

## Modelo de dados (Postgres)
- `org`, `account`, `membership(role)` — multi-tenant desde o dia 1, RLS por `org_id`
- `device(id, org_id, provider, provider_ref, fingerprint_id, status, proxy_id, region, cost_cents_h)`
- `fingerprint(modelo, build, densidade, imei, android_id, mac_wifi, mac_bt, bssid, serial, locale, tz, lat, lon, operadora, seed, criado_em)` — imutável após criação
- `session(device_id, iniciada, encerrada, minutos, pico_cpu, pico_bw, motivo_fim)`
- `video(org_id, s3_key, segundos, tem_som, hash, status_proc)` + `device_video(device_id, video_id, posicao)`
- `job(id, org_id, device_id, tipo, payload, status, tentativas, idempotency_key, erro)`
- `order(id, org_id, tipo, valor, status, gateway, gateway_ref, pago_em)`
- `wallet_entry(org_id, kind, valor, saldo_apos)` — saldo só muda por lançamento
- `api_token(org_id, hash, escopo, expira)` — guardar hash, não o token
- `audit(org_id, ator, ação, alvo, antes, depois, ip, ua)`

## Contratos
- `DeviceProvider` (create/destroy/start/stop/inject/stopInject/props/install/adb) — adapters: armcloud, clousd, duoplus, mock
- Toda chamada de adapter: timeout, retry com jitter, circuit breaker por provedor, métrica de erro por endpoint
- `POST /v1/devices/:id/actions` com `Idempotency-Key`; devolve `202` + `job_id`
- `GET /v1/jobs/:id` e webhook `job.finished`
- Streaming: `POST /v1/devices/:id/session` → ticket curto (60 s) → `wss://media/…`, sem token de conta no cliente

## Fingerprint
- Perfis versionados por país; build, densidade, resolução e codename amarrados
- Gerado por seed determinística e verificado por `conferirCoerencia` antes de aplicar
- Aplicação no aparelho por `updatePadAndroidProp`, `updateSIM(country)`, `setWifiList` — falha em qualquer campo invalida a criação
- Auditoria semanal: amostra de 200 aparelhos, comparação de campos e alerta de colisão

## Mídia
- Upload direto ao S3 por URL pré-assinada; `ffprobe` valida áudio/duração; sem áudio gera aviso e exige confirmação
- Fila por aparelho, limite 25, worker com lock; injeção idempotente por versão de playlist
- Estado `off|starting|playing|error` publicado por SSE; o painel nunca trava a lista

## Billing
- Pix (Asaas) com webhook assinado, conciliação por `gateway_ref`, baixa idempotente
- Medição por relógio de sessão do control-plane, não do provedor
- Teto diário por aparelho, alerta em 80%, corte em 100%
- Teste: cobrança única em BRL, provisionamento no mesmo fluxo, sem recarga

## Segurança
- Sessão por cookie HttpOnly + SameSite=Lax, CSRF em mutação
- Token de API só com hash, escopo, expiração e rotação
- Segredos por serviço (Sealed Secrets); chaves de provedor nunca no front
- Rate limit por org e por IP; WAF na borda
- Log de auditoria imutável; PII mínima

## Observabilidade
- OpenTelemetry ponta a ponta; trace por `job_id`
- Métricas de negócio: aparelhos vivos, minutos, custo/hora, falha por provedor, taxa de LIVE derrubada
- Alertas: erro de adapter > 5% em 10 min, fila parada, TURN sem relay, teto estourado

## Deploy
- Kubernetes (EKS/GKE), HPA por fila; nós ARM para media
- Migrações versionadas e reversíveis; canário por provedor
- Backups diários do Postgres com teste de restauração mensal

## Critérios de aceite
- 500 aparelhos simultâneos com queda de viewer sem derrubar Android
- Injeção responde < 200 ms e conclui < 3 s
- Troca de provedor em produção por flag, sem deploy do web
- Custo por aparelho/hora exposto no painel e conciliado com a fatura do provedor
- Nenhuma credencial no bundle do cliente
