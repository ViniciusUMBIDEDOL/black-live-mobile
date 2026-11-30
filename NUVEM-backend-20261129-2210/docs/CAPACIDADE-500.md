# Dimensionamento para 500 usuários

Contas conservadoras, para 500 contas ativas com pico de 35% em sessão simultânea. Números servem para comprar e provisionar, não para enfeitar proposta.

## Premissas
| Item | Valor |
|---|---|
| contas ativas | 500 |
| aparelhos por conta (média) | 1,2 → **600 aparelhos** |
| sessões simultâneas no pico | 35% → **210 streams** |
| vídeo por sessão | 1,5 Mbps + 96 kbps de áudio ≈ 1,6 Mbps |
| saída direta (STUN) / relay (TURN) | 70% / 30% → **63 relays** |
| banda de relay no pico | 63 × 1,6 Mbps ≈ **101 Mbps** |
| banda total de mídia no pico | ≈ **336 Mbps** |
| retenção de vídeo por aparelho | 20 GB → 12 TB + 30% = **16 TB** |

## Frota de servidores
| Função | Especificação | Qtde | Observação |
|---|---|---|---|
| web (Next/BFF) | 4 vCPU / 8 GB | 2 | atrás de balanceador |
| control plane (API, jobs) | 4 vCPU / 8 GB | 2 | fila e scheduler |
| Postgres | 4 vCPU / 16 GB, disco NVMe | 1 + réplica | backup diário |
| Redis | 2 vCPU / 4 GB | 1 | fila, lock, cache |
| coturn | 4 vCPU / 8 GB, 1 Gbps, IP público | 3 | 70 relays por nó no pico |
| storage | R2 ou B2 | 16 TB | lifecycle 90 dias |

Não colocar coturn no mesmo host do banco nem do web: relay saturado derruba login.

## Rede e borda
- Cloudflare com WAF, Bot Fight Mode e rate limit por IP em `/login` e `/api/auth/*`.
- Balanceador na frente de web e media; healthcheck em `/__canary/ping` e `/login`.
- IPv6 habilitado; monitorar perda e jitter por nó de relay.
- Alerta em 60% de banda de cada nó de coturn.

## Custo mensal de referência (BRL)
| Item | Cálculo | Total |
|---|---|---|
| aparelhos no provedor | 600 × R$ 150 | R$ 90.000 |
| proxies (só quem precisa, ~25%) | 150 × R$ 12 | R$ 1.800 |
| infra (Hetzner/OVH, 9 nós) | — | R$ 4.200 |
| banda de relay excedente | ~101 Mbps de pico | R$ 1.500 |
| storage 16 TB | US$ 0,015/GB | R$ 1.300 |
| e-mail + observabilidade | — | R$ 300 |
| **total** | | **≈ R$ 99.100** |

Custo por conta: **≈ R$ 198/mês**. Preço de venda sustentável: **R$ 249 a R$ 299** por aparelho (margem 20–35%), com proxy e espaço vendidos à parte.

## Fases
| Fase | Contas | Infra | O que muda |
|---|---|---|---|
| 1 | até 50 | 1 web, 1 control, Postgres local, 1 coturn | validação de produto |
| 2 | até 200 | dobra web/control, réplica, 2 coturn, R2 | primeiro SLA |
| 3 | 500 | desenho acima | contrato com provedor e WAF pago |
| 4 | 1.000+ | frota ARM própria (array RK3588 ou bare metal Axion) | margem e fidelidade |

## Gargalos e mitigação
1. **Banda de relay** — é o primeiro a estourar. Mitigar com STUN agressivo, coturn dedicado e limite de bitrate por sessão.
2. **Estoque do provedor** — reservar lote mínimo contratual e manter segundo adapter pronto (`clousd`).
3. **Rate limit da API do provedor** — fila com backoff e cache de leitura.
4. **Banco** — cada aparelho gera pouca linha; o risco é sessão e evento. Particionar `sessao` e `eventos_seguranca` por mês.
5. **Storage** — cota por conta (20 GB) com bloqueio em 100% e lifecycle de 90 dias.

## Teste de carga (antes de abrir)
- k6: 210 sessões de mídia por 30 min, 200 logins/min, 50 injeções/min.
- Critério de aprovação: p95 de login < 800 ms, injeção < 300 ms, perda de pacote < 2%, zero queda de aparelho por falta de recurso.
