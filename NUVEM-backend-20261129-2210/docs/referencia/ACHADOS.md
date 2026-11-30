# Achados — inspeção do alvo (teste de 2 dias)

## Identificação da infra (confirmada)
- WebSocket de streaming: `wss://acceleratorserver.cai.crtrcloud.com:30443/?token=...`
- Protocolo próprio em JSON: `{"Action":"Play","Data":{...}}` com `RequestId`, `Token`, `AndroidInstanceId`, `ClientSession`; resposta com `AppId`, `Code`, `Role:"player"`, `ServerSession`.
- `AndroidInstanceId` = padCode `ACP251010FSZ72BK` (prefixo ACP + data 251010 + serial).
- Host `crtrcloud.com` + AppId 1357334791 → fornecedor de infra (CRTRCloud / linha VSPhone-ArmCloud). **Não há infra própria.**
- Player é `<video>` alimentado por WebRTC; a API do app só proxya `/api/cloud-phone/*`.

## Superfície interna observada
- `/api/cloud-phone`, `/api/cloud-phone/preview?padCodes=`, `/api/cloud-phone/camera?padCode=`, `/api/cloud-phone/screen/log/socket?token=`, `/api/cloud-phone/apps/icon?id=`
- `/api/commercial/launch/cloud-console/{first-live,products,numbers,chat}?pad=`
- `/api/commercial/launch/wallet`, `/api/commercial/launch/support`
- Respostas comprimidas; painel usa polling constante de wallet.

## Aparelho provisionado
- Modelo declarado: **SM-S9110** (Galaxy S23 variante CN/HK), Android **13**
- Build: `TP1A.220624.014.S9110ZHS2AWI2`
- SIM 1: operadora **Vivo**, número `+557317799074`; SIM 2: desconhecido/sem valor
- IP interno: `192.168.100.15` (IPv4), `fe80::d5df:b3cc:c080:be52` (IPv6)
- **MAC Wi-Fi: `00:02:00:00:00:00`** e **Bluetooth: `02:00:00:00:00:00`** → genéricos, iguais em qualquer instância (ponto fraco de fingerprint)
- Armazenamento: 69 GB sistema, 869 MB apps (aparelho "novo", 20 GB de HD virtual à parte)
- Uptime crescente e estável; sessão sobrevive a fechar a aba

## Fluxo comercial
- Cadastro: e-mail + senha, **MFA por código de 6 dígitos no e-mail**, oferta de passkey depois
- Teste: US$ 5,49, 1 celular, 2 dias, pagamento único — mas **só via saldo**: precisa recarregar (US$ 6 mínimos), depois "Confirmar aluguel"
- Checkout Stripe **live mode**, Pix em BRL com cotação PTAX do dia, sem taxa (R$ 33,26 por US$ 6)
- Cobrança no cartão aparece como "Vasconcelos Nutrition Ltda"
- Central da LIVE: US$ 12 por celular/30 dias, à parte

## UI/limites
- Passo a passo "primeira LIVE em 5 passos" no topo da lista de celulares
- Ações do card: Tela, Câmera, Proteções, Renovar; painel direito com Emergência, Reiniciar, Desativar tela, Ativar áudio, campo "Digitar no aparelho"
- Menu: Operação (Celulares, Vídeos e imagens, Tarefas automáticas, Aplicativos, Proxy, Amostras grátis), Ferramentas (Tradução de vídeo, Central da LIVE), Comunidade (Grupo VIP), Conta
- Convites de afiliados 20% por 24 meses, popup de indicação insistente

## Método que funciona (para repetir)
- Playwright com perfil persistente + proxy mitm + `ignore_https_errors`, `domcontentloaded` (networkidle estoura)
- Login em 2 etapas (e-mail → senha → MFA lido no mail.tm)
- Fechar popups por "Não mostrar mais"/"Agora não" antes de clicar
- Interagir com o Android por coordenada relativa ao `<video>`; rolar por **arraste** (wheel não funciona em várias telas)
- Digitar no Android pelo campo "Digitar no aparelho" (`page.get_by_placeholder`)

## Câmera (recurso central) — reproduzido
- Fluxo: aba Câmera → "Enviar vídeo" → modal pede nome do produto → upload → badge "Sem som" → selecionar (checkbox) → "Usar vídeos na câmera" → aviso de mudo → "Enviar assim mesmo".
- Limite: 25 vídeos por celular; aviso explícito de que sem áudio a LIVE passa muda.
- Estado ativo: "Passando agora · faltam 0:01", controles Trocar vídeos / Recomeçar / Desativar. Repetir reprodução ligado por padrão.
- Vídeo de 6 s aceito e indexado como "teste-camera - 01/01 - 00min06s.mp4".

## Proxy e região
- Todo celular já vem com IP de São Paulo incluso.
- IP residencial de outro país: US$ 7,80/30d, US$ 15,60/60d, US$ 19,50/90d (US$ 0,26/dia; 0,22/dia no trimestre). Protocolo HTTP.
- Aceita proxy próprio SOCKS5 ou HTTP, aplicado por celular.
- Seletor de país no aluguel (30 países) — Brasil default.

## Limites de UI observados
- Painel em 6 idiomas (PT, EN, TH, MS, VI, FIL).
- Lista de vídeos trava durante injeção ativa (aviso na tela).
