# Implementação — decisões de engenharia da nossa plataforma

Cinco frentes implementadas e provadas em execução real. Todas rodam na nossa plataforma.

## 1. Fingerprint completo e persistente
`lib/fingerprint.ts` gera identidade coerente a partir de semente: modelo, fabricante, build, densidade, resolução, codename, IMEI (15 dígitos, dígito verificador Luhn), Android ID, MAC Wi-Fi, MAC Bluetooth, BSSID (mesmo prefixo do Wi-Fi), serial, idioma, fuso, GPS e operadora — todos puxados do mesmo país.

- Pool de 7 perfis reais; build e densidade andam junto com o modelo
- `conferirCoerencia()` audita o resultado; a resposta da criação traz `coerencia: "ok"` ou a lista de erros
- Gravado em `devices.fingerprint_json` na criação e nunca regenerado — elimina o MAC genérico `00:02:00:00:00:00`

## 2. Camada de provedores (dois no dia 1)
`lib/providers/` com contrato `DeviceProvider` (criar, iniciar, parar, destruir, injetarVideo, pararVideo, adb).

- `mock`: roda tudo sem chave, grava estado no banco — é o padrão
- `armcloud`: OpenAPI com assinatura HMAC-SHA256, mapeia propriedades de fingerprint para `updatePadAndroidProp`, SIM por país, IP por `setWifiList`, `executeAdbCommand`
- `BLM_PROVIDER` escolhe; com `ARMCLOUD_AK`/`ARMCLOUD_SK` ele muda sozinho para o real

## 3. Injeção de vídeo que não trava
`lib/camera.ts` + `/api/devices/[id]/camera`:

- `PUT` enfileira (limite 25, como o mercado), `POST` injeta e responde **202 em ~9 ms**, `DELETE` para
- O estado (`off → starting → playing/error`) é consultável no `GET`; a tela faz polling de 3 s
- Aviso automático quando o vídeo não tem som, antes de iniciar
- A lista de vídeos continua utilizável durante a reprodução (a lista continua utilizável)

## 4. Teste em real, Pix, um clique
`/api/checkout/trial` gera BR Code com CRC16 válido (verificado: `0197` calculado = declarado) em R$ 27,90, sem recarga e sem cartão. `PUT` confirma e **provisiona o aparelho no mesmo passo**, devolvendo `pad_code` e fingerprint. Página em `/checkout`.

## 5. API pública e ADB por token
Tabela `api_tokens`; `lib/api-auth.ts` aceita cookie do painel ou `Authorization: Bearer blm_…`, com escopo `read`/`write`. Rotas: `GET/POST /api/v1/devices`, `POST /api/v1/devices/:id/actions` (start, stop, inject, camera-off) e `POST /api/v1/devices/:id/adb`. Gestão em `/tokens`.

---

## Como rodar

```bash
cd ~/blacklivemobili
NODE_ENV=production npm run build
systemctl --user restart blm-site        # já é o serviço, porta 8800
```

Teste de fumaça completo:

```bash
bash scripts/smoke.sh
```

Ele faz login, cria aparelho, confere coerência, gera token, lista por Bearer, roda ADB, enfileira e injeta vídeo, confere o estado e para, gera Pix, valida o CRC e confirma o pagamento provisionando o aparelho.

### Variáveis
| Variável | Para quê |
|---|---|
| `BLM_PROVIDER` | `mock` (padrão) ou `armcloud` |
| `ARMCLOUD_AK` / `ARMCLOUD_SK` | chaves da OpenAPI; presentes = provedor real |
| `ARMCLOUD_BASE` | base da API (padrão `https://api.vsphone.com`) |
| `BLM_PIX_KEY` | chave Pix que entra no BR Code |

### Plugar o provedor real
1. Preencher `ARMCLOUD_AK`, `ARMCLOUD_SK` em `/home/vinicius/.hermes/profiles/engerevez/.env` do serviço ou no `blm-site.service`.
2. `BLM_PROVIDER=armcloud` e reiniciar.
3. Validar os nomes de ação (`createMoneyOrder`, `updatePadAndroidProp`, `setWifiList`, `executeAdbCommand`, `injectVideoStream`): os três primeiros e o ADB estão documentados na OpenAPI; injeção de vídeo é do SDK cliente e pode exigir ajuste no nome.

### Trocar/”. adicionar provedor
Criar `lib/providers/<nome>.ts` implementando `DeviceProvider` e registrar em `lib/providers/index.ts`. Nenhuma rota muda.

---

## Telas de produto (entregues depois)
Todas com dado real no SQLite, testadas por HTTP e abertas no navegador:

- **Tarefas automáticas** (`/tarefas` + `/api/automacoes`): catálogo por plataforma, seleção até 16 aparelhos, lote com fila, log e histórico.
- **Aplicativos** (`/apps` + `/api/apps`): catálogo de 57 apps por categoria, instalar por aparelho e "abrir" quando já instalado.
- **Vídeos** (`/videos` + `/api/videos/upload`): upload multipart, `ffprobe` para duração e áudio, cota de 20 GB com barra e recusa em 413.
- **Proxy** (`/proxy`): planos de 30/60/90 dias com débito, IP próprio SOCKS5/HTTP, lista de IPs com validade.
- **Amostras** (`/amostras`): vitrine com comissão, aptidão por saldo/aparelho e pedido com prazo.
- **Tradução** (`/traducao`): voz ou lipsync, até 6 idiomas, estimativa de custo antes de disparar e histórico.
- **Central da LIVE** (`/central`): liga/desliga por aparelho, cobra R$ 60/30 dias, métricas e proteções.
- **Grupo VIP** (`/grupo-vip`): critérios calculados (plano, central, R$ 2.000, 3 dias) com progresso.
- **Afiliados** (`/afiliados`): ativação com código, faixas 10/15/20, link, comissões e regras.
- **Equipe** (`/equipe`): convite com aparelhos e ações por membro, limite de 10, remoção com limpeza de permissões.
- **Segurança** (`/seguranca`): TOTP (segredo + otpauth + confirmação), sessões e sair de todos.
- **Minha conta** (`/conta`): dados, consumo e exclusão com efeito explícito.
- **Assinatura** (`/assinatura`): validade por aparelho e renovação debitando o saldo.
- **Ajuda** (`/ajuda`): 12 guias por categoria com busca.
