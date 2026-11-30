# Pacote de construção — BlackLiveMobili

## Regra de ouro
Construa pela especificação, não pela referência. A referência serve para conferir cobertura de tela e estado; redação, nomes e decisões são nossos.

## Normativo (leia e siga)
1. `PROMPT-CLAUDE-CODE.md` — fases, regras e definição de pronto
2. `ARQUITETURA-ROBUSTA.md` — topologia, modelo de dados, contratos, segurança, deploy
3. `ESPECIFICACAO-PRODUTO.md` — requisitos por tela, estados e diferenciais
4. `IMPLEMENTACAO.md` — o que já roda e não deve ser reescrito
5. `CATALOGO-AUTOMACAO.md` — plataformas e modelos de automação necessários
6. `ANTI-RECON.md` — travas, canário, limite e a lista de cadeados pendentes
7. `FORNECEDORES.md` — links, preço de referência e critério por categoria
8. `CAPACIDADE-500.md` — dimensionamento, custo e fases para 500 contas
9. `IMPLANTACAO.md` — checklist de produção com TLS, backup, WAF e go-live

## Referência (consulte, não copie)
`referencia/`
- `screens/` — capturas das telas
- `telas/*.txt` — texto bruto de cada tela
- `ACHADOS.md` e `RELATORIO-INSPECAO.md` — achados técnicos de infraestrutura e fingerprint

`ARQUITETURA-E-MERCADO.md` é estudo de mercado (preço e posicionamento). `referencia/ESTRUTURA-ALVO.md` é o inventário cru do painel estudado.

## Regras de redação
1. Nome de tela é decisão nossa: use os da especificação.
2. Copy sempre reescrita, nunca reproduzida.
3. Ícone, ordem e agrupamento de menu são livres.
4. Ao divergir da referência, siga a especificação e registre no PR.

## Como usar
1. Abra o Claude Code na raiz do repositório.
2. Cole `PROMPT-CLAUDE-CODE.md`.
3. Peça a fase F1 e só avance quando os critérios de aceite passarem.
4. Em cada fase rode `bash scripts/smoke.sh` e os testes e2e.

## Prioridade
Diferencial não é tela bonita: é fingerprint único, teste em real com Pix em um clique, injeção sem travar, API pública e dois provedores. O que não avança nisso é secundário.
