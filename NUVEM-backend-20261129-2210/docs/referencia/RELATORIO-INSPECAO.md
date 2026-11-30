# Relatório de inspeção — celularnanuvem.com

Janela: teste de 2 dias (US$ 5,49), conta pr��pria, aparelho `ACP251010FSZ72BK`. Evidência em `screens/`, `har/`, `notas/`.

## Veredito de arquitetura
**É revenda de infraestrutura de terceiro.** O player não é deles: um WebSocket proprietário abre em `wss://acceleratorserver.cai.crtrcloud.com:30443/?token=...` e fala JSON (`Action: Play`, `AndroidInstanceId`, `ClientSession`/`ServerSession`, `AppId: 1357334791`). Toda a API do produto (`/api/cloud-phone/*`) só faz proxy para o provedor. O termo de uso confirma: "celulares fornecidos por parceiro de infraestrutura".

Implicação: a barreira de entrada é comercial, não técnica. Copiar o produto é viável; superá-lo é fácil em engenharia (control plane multi-provedor) e em oferta (cobrar em real).

## Fingerprint do aparelho
- Modelo declarado `SM-S9110` (Galaxy S23 CN/HK), Android 13, build `TP1A.220624.014.S9110ZHS2AWI2`
- SIM 1 ativo com operadora **Vivo** e número `+557317799074`; SIM 2 vazio
- IP interno `192.168.100.15`
- **MAC Wi-Fi `00:02:00:00:00:00` e Bluetooth `02:00:00:00:00:00`** — genéricos, iguais entre instâncias
- IMEI do slot 2 em branco na tela; armazenamento "novo" (869 MB usados)

Leitura: build coerente com hardware real, mas MAC fixo é assinatura fraca. Aqui está o nosso diferencial mais barato — MAC/BSSID/serial únicos e persistentes por instância.

## Fluxo comercial
Cadastro e-mail + senha, **MFA por código no e-mail**, passkey opcional. O teste não pode ser pago direto: exige recarregar saldo (mínimo US$ 6, Pix R$ 33,26 a 5,543) e depois "Confirmar aluguel" debitando US$ 5,49. Stripe em modo live; cobrança como "Vasconcelos Nutrition Ltda". Central da LIVE à parte, US$ 12/celular/30d. Fricção real: dois passos e saldo antes do teste.

## Câmera (o coração do produto)
Upload com nome de produto, limite de 25 vídeos, aviso de áudio ausente, seleção por checkbox, injeção com "Passando agora · faltam 0:01" e controles de recomeçar/trocar/desativar. Loop ligado por padrão. Funciona, com fricção de dois avisos.

## Proxy e região
IP de São Paulo incluso; IP residencial de outro país a US$ 0,26/dia (7,80/30d, 19,50/90d), protocolo HTTP; aceita SOCKS5/HTTP próprio por celular. 30 países no aluguel. Painel em 6 idiomas.

## Pontos fortes deles
- Produto polido, copy de convers��o, onboarding em 5 passos
- Câmera e proteções de LIVE prontas; Central da LIVE com IA
- Cobrança por celular sem medidor de minuto (teto previsível)
- MFA e passkey; trilha de afiliados agressiva

## Fraquezas exploráveis
1. **MAC/BT genéricos** e IMEI parcialmente vazio — fingerprint fraco
2. **Teste exige recarga** e o checkout é em dólar com Pix convertido; atrito alto no Brasil
3. Lista de vídeos trava durante injeção
4. Sem API pública documentada e sem ADB exposto ao cliente
5. Dependência de um único provedor (CRTRCloud/linha VSPhone-ArmCloud)

## O que fazer com isso no nosso produto
1. Fingerprint completo e persistente (MAC, BSSID, serial, IMEI, modelo coerente) — atacar a fraqueza 1
2. Teste em real, Pix, 1 clique, sem recarga — atacar a 2
3. Injeção de vídeo sem travar a lista e com pré-validação de áudio — atacar a 3
4. API pública + ADB por token desde a v1 — atacar a 4
5. Camada de adapters com dois provedores no dia 1 — atacar a 5
