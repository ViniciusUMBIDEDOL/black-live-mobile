# Módulo anti-recon

Objetivo: quem chegar depois não repete o que fizemos no concorrente — não enxerga rota interna, não mapeia API com scanner barato e não copia resposta sem deixar rastro.

## O que está ativo

| Camada | Implementação | Efeito |
|---|---|---|
| Caminhos de scanner | `middleware.ts` lista `.env`, `.git`, `wp-admin`, `phpmyadmin`, `backup.zip`, `actuator`, `docker-compose.yml` e afins | responde **403** com `x-blm-block: path` e `noindex` |
| Limite por IP | janela deslizante em memória, 300 req/min | **429** com `retry-after` e `x-blm-block: rate` |
| Canário | `GET /__canary/*` devolve token único e `x-blm-canary: 1` | quem varre o site encontra rota que não está em menu nenhum |
| Detecção de ferramenta | UA de curl, wget, python-requests, nmap, sqlmap, nuclei, ffuf, gobuster e cia | resposta marcada com `x-blm-tool: 1` |
| Rastreio por resposta | `x-blm-trace` com UUID curto em toda resposta | correlaciona log e detecta proxy/reescrita |
| Cabeçalhos | CSP restritiva, HSTS 1 ano, `frame-ancestors none`, `nosniff`, `no-referrer` externo, Permissions-Policy | trava clickjacking, sniffing e injeção de origem |
| robots | `public/robots.txt` proíbe todas as rotas internas e `/api/`, libera só estático e imagens | buscador não indexa painel; scanner caseiro perde pista |
| Painel de vigilância | `/anti-recon` lista eventos, resumo de 7 dias e botão para disparar as sondas | você vê o que bateram e testa a trava sem abrir terminal |
| Registro | tabela `eventos_seguranca` | trilha auditável por org e data |

Provas executadas: `.env`, `wp-admin` e `phpmyadmin` → **403**; `/__canary/ping` → **200** com `x-blm-canary: 1`; requisição com curl recebeu `x-blm-tool: 1`; toda resposta carrega CSP e HSTS.

## O que o atacante perde
1. Não descobre `?view=` nem nomes de rota por varredura de diretório.
2. Não sabe se está falando com o servidor real (trace muda a cada resposta).
3. Não passa de 300 req/min sem tomar 429.
4. Não indexa o painel.
5. Não consegue embutir o app em iframe para phishing de sessão.

## Próximos cadeados (para a fase de infra)
1. **Cloudflare**: WAF gerenciado, Bot Fight Mode, rate limit na borda e página de desafio em `/login` acima de 10 tentativas.
2. **Turnstile** no cadastro e no login.
3. **MFA obrigatório** para conta com saldo (já implementado o TOTP).
4. **Assinatura de resposta** para endpoint público (`x-blm-sig`) e verificação no cliente.
5. **Ofuscação** do bundle de produção (nomes de chunk e sourcemap desligado).
6. **Honeypots** de formulário (`/api/lead` falso) e de credencial (campo oculto que preenche sozinho).
7. **Detecção de mitm**: conferir `cf-ray` ausente em produção e alertar.
8. **Alerta ativo** por e-mail/Telegram quando `eventos_seguranca` passar de N em 10 min.
9. **Rotação de `BLM_SECRET`** e invalidação de sessão em massa.
10. **Teste mensal**: rodar nuclei e ffuf contra a própria instância e comparar o que aparece.

## Regra de ouro
Nenhuma rota nova entra em produção sem: estar na lista de `PROTEGIDAS` (se for área logada), ter limite coerente e não vazar nome de tabela ou de provedor no erro.
