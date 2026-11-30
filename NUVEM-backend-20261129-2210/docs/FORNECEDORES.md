# Fornecedores e links

Lista operacional por categoria, com preço de referência e critério de escolha. Contratar em dois provedores por categoria onde houver risco de ficar sem estoque.

## Provedor de aparelho (essencial)
| Fornecedor | Link | Modelo | Preço de referência |
|---|---|---|---|
| VSPhone / ArmCloud | https://www.vsphone.com/open-api · docs: https://cloud.vsphone.com/vsphone/doc/en/ | API + SDK, revenda | por instância, sob consulta |
| Clousd | https://clousd.com/rent-android-phone/ · API: https://clousd.com/blog/cloud-phone-api/ | minuto, API e ADB | US$ 0,004/min, teto US$ 0,80/dia |
| DuoPlus | https://www.duoplus.io/ | hardware próprio + PaaS | sob consulta |
| DeviceFarm | https://devicefarm.io/pricing | slot mensal, REST + MCP | US$ 39,99/20 aparelhos |
| Anbox Cloud (Canonical) | https://anbox-cloud.io/ | plataforma própria | licença + infra |

Critério: começar com ArmCloud (paridade de recursos e injeção de vídeo), manter Clousd como segundo adapter. Pedir: limite de instâncias, região BR, prazo de provisionamento, se expõe ADB e se aceita `updatePadAndroidProp`.

## Proxy
| Fornecedor | Link | Tipo | Preço de referência |
|---|---|---|---|
| ProxyBox | https://proxybox.com.br/android-na-nuvem | ISP BR + venda junto do aparelho | R$ 21,90/IP-dia |
| ShieldProx | https://shieldprox.com.br/celular-na-nuvem-tiktok | 4G BR | por plano |
| IPRoyal | https://iproyal.com/residential-proxies/ | residencial global | a partir de US$ 1,75/GB |
| Decodo (ex-Smartproxy) | https://decodo.com/proxies/residential | residencial global | a partir de US$ 3,50/GB |
| Oxylabs | https://oxylabs.io/products/residential-proxy-pool | residencial global | sob consulta |
| Bright Data | https://brightdata.com/proxy-types/residential-proxies | residencial global | por GB |
| Proxy-Seller | https://proxy-seller.com/ | ISP por país | por IP/mês |

Critério: ISP BR para o público nacional; residencial para fora. Exigir autenticação por usuário/senha, IP fixo com validade e API de checagem de IP. Nunca usar datacenter em conta de marketplace.

## Pagamento
| Fornecedor | Link | Uso |
|---|---|---|
| Asaas | https://docs.asaas.com/ | Pix com webhook assinado, cartão, split |
| Pagar.me | https://docs.pagar.me/ | Pix e cartão, antifraude |
| Stripe | https://stripe.com/br/payments | cartão internacional, Pix |
| Mercado Pago | https://www.mercadopago.com.br/developers | Pix e cartão |

Critério: Pix com confirmação em webhook, conciliação por `gateway_ref` e reembolso por API. Asaas como principal, Stripe como reserva.

## E-mail transacional
| Fornecedor | Link | Uso |
|---|---|---|
| Resend | https://resend.com/docs | código de login, convite, recibo |
| Postmark | https://postmarkapp.com/ | entrega crítica |
| Amazon SES | https://aws.amazon.com/ses/ | volume e custo baixo |

Critério: domínio próprio com SPF, DKIM e DMARC; taxa de entrega acima de 99% em teste.

## Storage de vídeo
| Fornecedor | Link | Uso |
|---|---|---|
| Cloudflare R2 | https://developers.cloudflare.com/r2/ | vídeo com saída sem egress |
| Backblaze B2 | https://www.backblaze.com/cloud-storage | backup frio |
| Wasabi | https://wasabi.com/ | arquivo |

Critério: R2 por não cobrar saída; URL pré-assinada e lifecycle de 90 dias.

## Streaming (TURN)
| Fornecedor | Link | Uso |
|---|---|---|
| Coturn (self-host) | https://github.com/coturn/coturn | relay próprio |
| Metered TURN | https://www.metered.ca/tools/openrelay/ | relay gerenciado |
| Cloudflare Calls | https://developers.cloudflare.com/calls/ | SFU gerenciado |

Critério: coturn próprio em nó separado, com Metered como plano B. Nunca compartilhar TURN com o banco.

## Infra
| Fornecedor | Link | Uso |
|---|---|---|
| Hetzner | https://www.hetzner.com/cloud | web e control plane baratos |
| OVHcloud | https://www.ovhcloud.com/ | bare metal e IP |
| Oracle Cloud | https://www.oracle.com/cloud/free/ | camada gratuita para ensaio |
| AWS | https://aws.amazon.com/ec2/ | bare metal ARM (C6g/C8g) se for próprio |

Critério: provedor com IPv6, snapshot e firewall de grupo. Para infra própria de aparelho, só bare metal ARM.

## Observabilidade e apoio
| Ferramenta | Link | Uso |
|---|---|---|
| Uptime Kuma | https://github.com/louislam/uptime-kuma | monitor próprio |
| BetterStack | https://betterstack.com/uptime | alerta externo |
| Sentry | https://sentry.io/ | erro de aplicação |
| Grafana Cloud | https://grafana.com/products/cloud/ | métrica e log |

## Contato — o que pedir em toda negociação
1. Região brasileira e latência medida.
2. Prazo de provisionamento e estoque mínimo garantido.
3. Se aceita fingerprint customizado (build.prop, SIM por país, MAC).
4. Se expõe ADB e injeção de vídeo na câmera.
5. Contrato com SLA, multa e aviso prévio de reajuste.
6. Faturamento em real com Pix, quando possível.

> Os links acima são de documentação e contratação; preços mudam e devem ser reconfirmados antes de fechar.
