# Mapa de mercado e arquitetura — cloud phone para LIVE commerce
Levantamento de 29/11/2026. Fontes públicas (sites, docs de API, GitHub, pricing). Objetivo: saber o que existe por trás desse tipo de produto para construir uma base superior ao alvo `celularnanuvem.com`.

---

## 1. Resumo executivo

O mercado se divide em **três camadas** e quase ninguém é dono das três:

| Camada | Quem faz | Exemplos |
|---|---|---|
| Infra (ARM em datacenter, virtualização Android, streaming) | 4 a 6 empresas no mundo | ArmCloud/VSPhone, DuoPlus, Anbox Cloud (Canonical), Cuttlefish (Google), redroid self-host |
| Produto (painel, casos de uso, IA, proxy, cobrança) | revendedores e SaaS verticais | celularnanuvem.com, GeeLark, Clousd, ProxyBox, ShieldProx |
| Canal | afiliado, agência, comunidade | afiliados do próprio alvo, grupos de TikTok Shop |

**O alvo é camada 2 pura**: o SDK que roda no app deles é o `ArmCloudEngine` (VMOS/ArmCloud), a API é `openapi.armcloud.net`, os aparelhos vêm de parceiro e o pagamento é Stripe. A inteligência do negócio está no empacotamento — não no hardware.

Consequência: copiar o produto sem a camada 1 é possível e rápido; **superá-los exige** ou (a) infra própria com melhor fidelidade de dispositivo, ou (b) orquestração multi-provedor com produto e confiabilidade muito melhores. O caminho recomendado é (b) primeiro, (a) depois, com números.

---

## 2. Atores mapeados

### Brasil
| Ator | Modelo | Preço | Observação |
|---|---|---|---|
| celularnanuvem.com | assinatura por celular, em dólar | US$ 5,49 teste 2d; US$ 49,99/mês; 39,99/mês 90d; 29,99/mês anual | foco LIVE TikTok Shop, Central da LIVE com IA, 6 idiomas, 30 países. Infra de terceiro |
| ProxyBox | aluguel por hora/dia/semana/mês, PIX em real | R$ 8/h só aparelho; R$ 29,90/h com IP; R$ 119,90/mês aparelho | aparelho **físico** Galaxy S8/Android 9, sem som/câmera/GPS. Vende proxy junto |
| ShieldProx | celular + IP móvel 4G Vivo | por plano | posicionado em aquecimento de conta TikTok |
| Clousd | API + minuto, Android 12–17, região BR | US$ 0,004/min, teto US$ 0,80/dia, 30 min grátis | API e ADB explícitos, foco automação |
| DeviceFarm | assinatura por slot | US$ 39,99/mês 20 aparelhos; automação +US$ 99 | fingerprint persistente por dispositivo, REST/MCP |

### Internacional
| Ator | Modelo | Preço | Observação |
|---|---|---|---|
| GeeLark | perfil + minuto | US$ 5/mês 5 perfis; US$ 0,007/min; teto US$ 1,20/d; aluguel US$ 29,90/aparelho; parallel US$ 39,90 | antidetect, RPA, sincronizador, ADB, API |
| DuoPlus | hardware privado + PaaS | sob consulta | servidor 2U com **96 SoCs RK3588S**, 768 núcleos, 1,5 TB RAM |
| Multilogin | cloud phone dentro do antidetect browser | assinatura | marca forte, foco multi-conta |
| VMOS Cloud | cloud phone barato | baixo | origem do SDK ArmCloud |
| Anbox Cloud (Canonical) | plataforma de Android em escala | licença + infra | roda em **C4A metal** (Axion ARM) |
| Cuttlefish (Google) | AVD oficial em container, requer KVM | custo de bare metal | referência de fidelidade AOSP |

### Sinais de preço/posicionamento
- Faixa internacional de minuto: US$ 0,004–0,007 (Clousd, GeeLark).
- Faixa de aluguel mensal: US$ 29,90–49,99 por aparelho.
- Teto diário por aparelho é padrão de mercado (US$ 0,80–1,20/dia) para não espantar quem faz LIVE longa.
- Quem cobra em real e por PIX (ProxyBox) ataca o público que não tem cartão internacional — brecha comercial clara.

---

## 3. Anatomia técnica real (o que está por trás)

Cinco camadas, do metal ao produto:

### 3.1 Metal e virtualização
- **ARM nativo** (RK3588/RK3588S, board array, Axion C4A metal): Android roda na arquitetura para a qual foi compilado. Fingerprint mais crível, codec de vídeo por hardware, densidade alta por chassi.
- **Container Android (redroid)**: `binderfs`, `--privileged`, um container por instância, `/data` em volume próprio. Densidade altíssima, custo baixo, mas assinatura de "mesma origem" entre instâncias.
- **VM com KVM/crosvm (Cuttlefish)**: fidelidade AOSP alta, exige `/dev/kvm`, só em bare metal ou instância com virtualização aninhada.
- Trade-off documentado pelos próprios concorrentes: container para detecção leve, bare metal ARM para risco alto e operação longa.

### 3.2 Streaming de tela
- Fonte canônica é **scrcpy** (H.264 do encoder do dispositivo), embrulhado em WebRTC: `scrcpy-bridge` (Rust, zero reencode), `ws-scrcpy` (WebCodecs), ou solução proprietária com coturn para NAT.
- Regras de produção: nunca `--net=host` com redroid privilegiado (o `netd` limpa a tabela de rotas do host); modo relay TURN ou porta UDP por instância; sessão de viewer destacável sem derrubar o Android.
- Áudio por OPUS em DataChannel; controle por DataChannel binário.

### 3.3 Identidade do dispositivo (antidetect)
- O que os apps leem: IMEI, Android ID, MAC de Wi-Fi e Bluetooth, BSSID, serial, `ro.product.*` em `build.prop`, sensores, bateria, fuso, locale, GPS.
- Padrão de mercado: **fingerprint único e persistente por instância**, gerado na criação e mantido até a exclusão; coerência entre todos os campos (modelo, densidade, versões, operadora) — incoerência é o que denuncia.
- API do provedor faz isso direto: `updatePadAndroidProp`, `updateSIM` (SIM por país), `replacePad` ("novo aparelho" em um toque), `setWifiList`.

### 3.4 Câmera virtual (o coração do caso LIVE)
- Receita validada: host injeta vídeo por `ffmpeg` em `v4l2loopback`, container recebe `--device /dev/videoN`, AOSP usa o **external camera provider** e enxerga um UVC comum. Não se escreve HAL.
- Armadilhas conhecidas: HAL só aceita MJPEG, fps do loopback acima do `fpsBound` derruba o device, permissão `root:video` e grupo inexistente no Android, provider HIDL × AIDL por versão.
- Provedor comercial resolve com um método só: `startInjectVideoStream` / `stopInjectVideoStream` (ArmCloud SDK).

### 3.5 Control plane e produto
- APIs de instância (criar, reiniciar, resetar, propriedades, instalar app, tocar, upload) autenticadas por **HMAC-SHA256** com AK/SK.
- Acima disso: grupos, controle de grupo, equipe e permissões, proxy por instância, região/idioma/GPS por país, cobrança por minuto ou assinatura, IA de chat de LIVE, relatórios.

---

## 4. Como o alvo é montado (evidência)

| Evidência | Leitura |
|---|---|
| App usa `ArmCloudEngine.prepare/start` e `maven.vmos.cn` | player e streaming são do SDK ArmCloud |
| OpenAPI assinada em `openapi.armcloud.net` com AK/SK | provisionamento e propriedades delegados ao provedor |
| Termo: "celulares fornecidos por parceiro de infraestrutura" | não há frota própria |
| `startInjectVideoStream` no SDK | "vídeo na câmera" é recurso do provedor, não deles |
| Proxies e HD virtual vendidos à parte, na carteira | revenda de proxy e storage |
| Stripe + PIX via Stripe | billing terceirizado |
| 30 países e SIM por país | vem do catálogo do provedor |
| Central da LIVE com IA | camada deles sobre o Gerenciador de LIVE |

**Conclusão**: eles são um produto fino, bem acabado, sobre infra alheia. O fosso deles é distribuição e polimento, não tecnologia. Isso é replicável e superável.

---

## 5. Rotas de construção

| Rota | Prazo | Custo | Risco | Uso |
|---|---|---|---|---|
| A. Revender API de provedor (ArmCloud, Clousd, DuoPlus) | dias | por instância | dependência, margem apertada | validar mercado já |
| B. Multi-provedor + produto próprio (control plane nosso) | 2–6 semanas | baixo/médio | médio | **recomendado para começar** |
| C. Infra própria (RK3588 array ou bare metal ARM + redroid/Cuttlefish) | 2–4 meses | alto (CAPEX) | alto | fidelidade e margem no longo prazo |

Rota B é a jogada: abstrair provedores atrás de uma interface única (`DeviceProvider`), escolher por região, preço e fidelidade, e migrar cliente sem trocar de produto. Se um provedor cai ou piora, troca-se o adaptador.

---

## 6. Arquitetura proposta (superior, sem reescrever do zero)

```
                        ┌───────────────────────────────┐
   painel (Next)  ─────▶│  Control Plane (nosso)        │
   app móvel/API  ─────▶│  auth, org, quota, billing    │
                        │  device registry, jobs, audit │
                        └──────┬───────────┬────────────┘
                               │           │
                    ┌──────────▼──┐   ┌────▼─────────────┐
                    │ Provider A  │   │ Provider B / C   │  (adapters)
                    │ ArmCloud    │   │ Clousd, DuoPlus  │
                    └──────┬──────┘   └────┬─────────────┘
                           │               │
                    ┌──────▼───────────────▼─────┐
                    │ Streaming gateway (WebRTC) │
                    │ TURN, sessão, gravação     │
                    └────────────┬───────────────┘
                    ┌────────────▼───────────────┐
                    │ Proxy/egress (ISP, mobile) │
                    └────────────────────────────┘
```

Componentes nossos, independentes de provedor:

1. **Device registry** — identidade lógica do aparelho (fingerprint, grupo, região, proxy, dono). Sobrevive à troca de provedor.
2. **Provider adapters** — contrato único: `create/destroy/start/stop/inject/props/install/adb`. Nenhuma regra de negócio dentro do adaptador.
3. **Streaming gateway** — WebRTC com TURN, sessão por aparelho, queda de viewer não derruba o Android.
4. **Egress** — proxy residencial/móvel por país, fixo ou por GB, checagem de IP antes de abrir a sessão.
5. **Billing** — minuto com teto diário, assinatura, carteira, Pix/cartão, medição por relógio de sessão auditável.
6. **Automação** — fila de jobs, lote até N, sincronizador de toques, ADB quando o provedor permitir.
7. **Conformidade de produto** — proteções de LIVE (tempo, tela preta, verificação), alertas push, relatório por aparelho.

Diferenciais que o alvo não tem ou tem fraco: multi-provedor com failover, medidor de IP, teste de fidelidade de fingerprint, API pública, webhooks, snapshot/restore de aparelho, exportação de auditoria.

---

## 7. Custos de referência

- Minuto internacional: US$ 0,004–0,007. Teto diário: US$ 0,80–1,20.
- Aluguel mensal de terceiro: US$ 29,90–49,99 por aparelho. Nossa assinatura precisa cobrir isso com margem.
- Hardware próprio: servidor 2U de 96 SoCs RK3588S; alternativa bare metal ARM em nuvem (C4A metal, C6g.metal ~US$ 2,18/h) rodando Cuttlefish/redroid.
- Proxy residencial BR: R$ 21,90/dia (ProxyBox) — é o maior item variável depois do aparelho.
- Infra de apoio: coturn (TURN), storage S3 para vídeo, fila, observabilidade.

---

## 8. Riscos

- **Detecção**: container x86 é mais fácil de flagrar que ARM nativo; incoerência de fingerprint derruba conta. Mitigação: perfil de coerência + preferência ARM.
- **Dependência**: provedor único é ponto de falha comercial. Mitigação: adapters e dois provedores desde o início.
- **Câmera**: injeção de vídeo é o recurso mais frágil entre provedores. Mitigação: teste de fumaça por provedor antes de vender o recurso.
- **Termos das plataformas**: LIVE gravada não é proibida, mas o resultado não é garantido; a página precisa dizer isso.
- **Custo de proxy**: pode comer a margem. Mitigação: teto por GB e franquia.

---

## 9. Plano por fases

| Fase | Entrega | Critério de saída |
|---|---|---|
| 0 (agora) | adaptar o painel atual para falar com um provedor real | criar, abrir player e injetar vídeo em aparelho de teste |
| 1 | streaming próprio com sessão resiliente | queda de viewer sem derrubar Android; áudio e toque |
| 2 | device registry + proxy + fingerprint | aparelho nasce com identidade coerente e IP do país |
| 3 | billing por minuto com teto + carteira Pix | cobrança e extrato batendo com o relógio de sessão |
| 4 | segundo provedor + failover | trocar provedor sem mexer no painel |
| 5 | automação, lote, webhooks, API pública | job em lote em 16 aparelhos |
| 6 | infra própria ARM | custo por instância abaixo do provedor |

---

## 10. Decisões abertas

1. Provedor inicial (recomendo ArmCloud pela paridade de recursos com o alvo; Clousd se a prioridade for API barata).
2. Moeda e meio de pagamento (real com Pix derruba atrito e é brecha contra o alvo, que só cobra em dólar).
3. Franquia de proxy incluída ou vendida à parte.
4. Profundidade de antidetect na v1 (só coerência de build.prop ou SIM e MAC também).

---

## Fontes
- celularnanuvem.com (home, termos, páginas de preço e comparativo)
- docs VSPhone/ArmCloud (SDK Android/H5, OpenAPI, llms-ai-reference)
- proxybox.com.br (preço de aparelho e IP), shieldprox.com.br
- clousd.com (preço por minuto, API), devicefarm.io (preço por slot, fingerprint)
- geelark.com/pricing e help.geelark.com/billing-basics
- duoplus.io (array RK3588S 96 SoCs), ccloudphone (bare metal ARM x container)
- github.com/remote-android/redroid-doc (deploy, câmera v4l2, issues 14/178/374/574)
- github.com/beeos-ai/scrcpy-bridge, github.com/x1nx3r/redroid-ws-scrcpy, maeek/rebroid
- google/android-cuttlefish, ubuntu.com/blog (Anbox em C4A metal), cloud.google.com (C4A metal)
