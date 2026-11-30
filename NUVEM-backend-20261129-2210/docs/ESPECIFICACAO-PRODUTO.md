# Especificação funcional — BlackLiveMobili

Documento normativo. Define o que o produto **deve** ter, escrito com nossas palavras. Requisito sem critério de aceite não está pronto.

## Global
1. Sidebar com grupos Operação (Celulares, Vídeos, Tarefas, Aplicativos, Proxy, Amostras), Ferramentas (Tradução de vídeo, Central da LIVE), Comunidade (Grupo VIP) e Conta.
2. Topo com saldo, recarga, estado do plano e seletor de idioma (6 idiomas).
3. Uma única faixa promocional visível por vez.
4. Busca de função por atalho de teclado.
**Diferencial**: busca de função e faixa de plano discreta, sem empilhar banners na dobra.

## Celulares
1. Lista em cards com nome editável, código curto, status, região, proxy, bateria e sinal.
2. Ações por card: abrir tela, câmera, proteções, renovar.
3. Filtro por estado, seleção múltipla, operação em lote, controle de grupo e modos de visualização.
4. Passo a passo de primeira LIVE até concluir.
**Diferencial**: miniatura ao vivo real, custo/hora, saúde do aparelho (CPU, FPS, latência) e selo de identidade verificada.

## Tela remota
1. Player com barra Voltar, Início, Recentes, Captura e Tela cheia.
2. Painel lateral com emergência, reiniciar, desligar tela, ativar áudio e envio de texto.
3. A sessão sobrevive a trocar de aba e só encerra por ação explícita.
**Diferencial**: atalhos de teclado, latência exposta e gravação de sessão.

## Vídeos e imagens
1. Biblioteca separada por tipo, com cota visível e compra de espaço.
2. Upload por arquivo ou link de nuvem, com validação de áudio e resolução antes de aceitar.
3. Ordenação, filtro por produto, associação de produto e ação "usar na câmera".
4. Estado por arquivo: processando, pronto, e aviso quando não tem som.
**Diferencial**: trim e capa dentro da biblioteca, alerta de cota em 80% e upload retomável.

## Câmera
1. Playlist por aparelho, limite de 25 itens.
2. Injeção assíncrona: resposta rápida e lista utilizável durante a reprodução.
3. Estados off, starting, playing e error, com parar, recomeçar e trocar.
4. Repetição ligada por padrão e aviso obrigatório de vídeo mudo.
**Diferencial**: arrastar para ordenar, prévia lado a lado e agendamento por horário.

## Tarefas automáticas
1. Catálogo por plataforma com versão de app exigida e descrição.
2. Execução por aparelho e em lote, com histórico e retry.
3. Editor visual de passos com variáveis.
**Diferencial**: versionamento do modelo por versão de app e API de disparo em lote.

## Aplicativos
- Catálogo próprio com no mínimo 170 apps, ícone, categoria e busca; **não** vem do fornecedor — o provedor só executa `installApp` e `openApp` por pacote.
- Instalação por aparelho com fila, estado (instalando, instalado, erro) e retry; botão vira "abrir" quando já existe.
- Categoria como filtro horizontal com contagem; "Outros" para o que não classificou.
- Ícone servido localmente (`/apps/<slug>.png`), com fallback neutro e carregamento preguiçoso.
- Curadoria versionada em `lib/catalogo-apps.ts`, para o catálogo não depender de banco no primeiro deploy.

**Diferencial**: pré-instalação em lote por perfil (ex.: kit "live TikTok") e alerta quando o pacote exigir Play Store ausente no aparelho.

## Central da LIVE
1. Métricas de GMV, itens e espectadores em tempo real.
2. IA responde o chat a partir da ficha do produto; produto refixado periodicamente.
3. Aviso de venda com som; proteções por tempo, por violação e por tela preta.
4. Encerramento automático e relatório pós-LIVE.
5. Cobrança mensal por aparelho em real (R$ 60 / 30 dias), com bônus de IP fixo.
**Diferencial**: tom da IA configurável, respostas por palavra-chave e custo por LIVE no relatório.

## Saldo e cobrança
1. Carteira em real com extrato por lançamento.
2. Recarga por Pix e cartão; teto diário configurável.
3. Teste pago em um clique, sem recarga e sem cartão.
**Diferencial**: moeda local, Pix no teste e limite de gasto.

## Afiliados
1. Link próprio, três faixas por volume mensal e janela de 24 meses.
2. Comissão pendente por 30 dias; saque após 90 dias a partir de valor mínimo.
3. Exige aparelho ativo para receber.
**Diferencial**: conversão por canal e kit de materiais pronto.

## Equipe
1. Convite por e-mail, permissões por aparelho, limite de 10 pessoas.
2. Histórico de 90 dias e acesso encerrado com o plano.
3. Aba de aparelhos autorizados por terceiros.
**Diferencial**: papéis prontos, expiração por data e aprovação em dois cliques.

## Segurança da conta
1. Passkey, com relogin para adicionar ou remover.
2. Dois fatores por e-mail e por app autenticador; ativação exige senha e código.
3. Sessões lembradas por 30 dias, com esquecer individual e sair de todos.
4. Exclusão de conta a qualquer momento, com efeito e prazo explícitos.
**Diferencial**: TOTP em ação sensível, códigos de recuperação e sessões com IP e país.

## Ajuda e instalação
1. Central de ajuda com busca, categorias e atendimento.
2. Instalação como app no iPhone e Android.
3. Compartilhamento de tela por link com prazo, sem senha.
**Diferencial**: resposta inline na busca, vídeos curtos e link com escopo e marca d'água.

## Regras transversais
1. Cobrança por aparelho, sem medidor de minuto.
2. Aviso de expiração e de vídeo mudo aparecem uma vez por contexto, não em toda tela.
3. API pública documentada desde a v1.
