import type Database from "better-sqlite3";
import { CATALOGO_APPS } from "./catalogo-apps";
import { CATALOGO_TAREFAS } from "./catalogo-tarefas";

/** Tabelas da camada de produto (catálogos, cobrança, segurança, filas). */
export function migrarProduto(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS apps_catalogo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pacote TEXT UNIQUE NOT NULL,
      nome TEXT NOT NULL,
      categoria TEXT NOT NULL,
      versao TEXT,
      icone TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS automacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      nome TEXT NOT NULL,
      plataforma TEXT NOT NULL,
      descricao TEXT NOT NULL,
      versao_app TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS execucoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      device_id INTEGER NOT NULL,
      automacao_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'fila',
      log TEXT,
      created_at INTEGER NOT NULL,
      finished_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS amostras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      loja TEXT NOT NULL,
      produto TEXT NOT NULL,
      categoria TEXT NOT NULL,
      comissao_pct INTEGER NOT NULL,
      preco_cents INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS amostra_pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      amostra_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pedido',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS guias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categoria TEXT NOT NULL,
      titulo TEXT NOT NULL,
      corpo TEXT NOT NULL,
      ordem INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER NOT NULL,
      ua TEXT,
      ip TEXT,
      criado_em INTEGER NOT NULL,
      visto_em INTEGER NOT NULL,
      lembrar INTEGER NOT NULL DEFAULT 0,
      revogada INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS comissoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      indicado TEXT NOT NULL,
      valor_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendente',
      libera_em INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS assinaturas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      device_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      cents INTEGER NOT NULL,
      vence_em INTEGER NOT NULL,
      ativa INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS traducao_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      video_id INTEGER NOT NULL,
      modo TEXT NOT NULL,
      idiomas TEXT NOT NULL,
      minutos REAL NOT NULL,
      cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'fila',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS central (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL,
      device_id INTEGER NOT NULL UNIQUE,
      ativa INTEGER NOT NULL DEFAULT 0,
      vence_em INTEGER,
      gmv_cents INTEGER NOT NULL DEFAULT 0,
      espectadores INTEGER NOT NULL DEFAULT 0,
      itens INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS segredo_2fa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER NOT NULL UNIQUE,
      segredo TEXT NOT NULL,
      ativo INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS afiliacao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL UNIQUE,
      codigo TEXT UNIQUE NOT NULL,
      ativa INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS preferencias (
      org_id INTEGER PRIMARY KEY,
      tema TEXT NOT NULL DEFAULT 'claro',
      idioma TEXT NOT NULL DEFAULT 'pt',
      densidade TEXT NOT NULL DEFAULT 'confortavel',
      fuso TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
      aviso_venda INTEGER NOT NULL DEFAULT 1,
      aviso_vencimento INTEGER NOT NULL DEFAULT 1,
      aviso_seguranca INTEGER NOT NULL DEFAULT 1,
      atualizado_em INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS acesso_privado (
      org_id INTEGER PRIMARY KEY,
      exigir_2fa_novo_ip INTEGER NOT NULL DEFAULT 1,
      bloquear_pais_estranho INTEGER NOT NULL DEFAULT 0,
      atualizado_em INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS eventos_seguranca (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER,
      tipo TEXT NOT NULL,
      detalhe TEXT,
      ip TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS permissao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL,
      device_id INTEGER NOT NULL,
      acoes TEXT NOT NULL DEFAULT 'ver',
      created_at INTEGER NOT NULL
    );
  `);

  // colunas adicionadas depois do primeiro deploy
  const cols = d.prepare("PRAGMA table_info(apps_catalogo)").all() as any[];
  if (!cols.some((c) => c.name === "icone")) {
    d.prepare("ALTER TABLE apps_catalogo ADD COLUMN icone TEXT").run();
  }

  const totalAuto = (d.prepare("SELECT COUNT(*) c FROM automacoes").get() as any).c;
  if (totalAuto < CATALOGO_TAREFAS.length) {
    d.prepare("DELETE FROM execucoes").run();
    d.prepare("DELETE FROM automacoes").run();
    const it = d.prepare("INSERT OR REPLACE INTO automacoes (slug,nome,plataforma,descricao,versao_app,created_at) VALUES (?,?,?,?,?,?)");
    for (const t of CATALOGO_TAREFAS) it.run(t.slug, t.titulo, t.plataforma, t.descricao, null, Date.now());
  }

  const total = (d.prepare("SELECT COUNT(*) c FROM apps_catalogo").get() as any).c;
  if (total < CATALOGO_APPS.length) {
    d.prepare("DELETE FROM apps_catalogo").run();
    semear(d);
    const ia = d.prepare("INSERT OR REPLACE INTO apps_catalogo (pacote,nome,categoria,icone,created_at) VALUES (?,?,?,?,?)");
    for (const a of CATALOGO_APPS) ia.run(a.pacote, a.nome, a.categoria, a.icone, Date.now());
  }
}

function semear(d: Database.Database) {
  const agora = Date.now();
  const apps: [string, string, string, string][] = [
    ["com.zhiliaoapp.musically", "TikTok", "Redes sociais e lives", "41.4.15"],
    ["com.tiktok.shop", "TikTok Shop Seller Center", "Vendas", "3.9.1"],
    ["com.instagram.android", "Instagram", "Redes sociais e lives", "352.0.0"],
    ["com.facebook.katana", "Facebook", "Redes sociais e lives", "487.0"],
    ["com.facebook.lite", "Facebook Lite", "Redes sociais e lives", "438.0"],
    ["com.threads.app", "Threads", "Redes sociais e lives", "352.0"],
    ["com.kwai.video", "Kwai", "Redes sociais e lives", "11.2"],
    ["com.google.android.youtube", "YouTube", "Vídeo e foto", "19.44"],
    ["com.whatsapp", "WhatsApp", "Mensagens", "2.26.45.80"],
    ["com.whatsapp.w4b", "WhatsApp Business", "Mensagens", "2.26.45.80"],
    ["org.telegram.messenger", "Telegram", "Mensagens", "11.4"],
    ["com.shopee.br", "Shopee", "Vendas", "3.42"],
    ["com.mercadolivre", "Mercado Livre", "Vendas", "12.0"],
    ["com.amazon.mShop.android.shopping", "Amazon Shopping", "Vendas", "30.1"],
    ["com.aliexpress.buyer", "AliExpress", "Vendas", "8.101"],
    ["com.shein", "SHEIN", "Vendas", "12.6"],
    ["com.spotify.music", "Spotify", "Música, vídeo e leitura", "9.0"],
    ["com.google.android.apps.photos", "Google Fotos", "Vídeo e foto", "7.9"],
    ["com.capcut", "CapCut", "Vídeo e foto", "13.3"],
    ["com.zhiliaoapp.musically.go", "TikTok Lite", "Redes sociais e lives", "38.7"],
    ["com.pinterest", "Pinterest", "Redes sociais e lives", "13.5"],
    ["com.reddit.frontpage", "Reddit", "Redes sociais e lives", "2025.44"],
    ["com.linkedin.android", "LinkedIn", "Redes sociais e lives", "9.31"],
    ["com.twitter.android", "X", "Redes sociais e lives", "11.24"],
    ["com.google.android.gm", "Gmail", "Mensagens", "2025.10"],
    ["com.google.android.apps.docs", "Google Drive", "Ferramentas", "2.25"],
    ["com.google.android.apps.maps", "Google Maps", "Transporte, comida e viagens", "11.150"],
    ["com.ubercab", "Uber", "Transporte, comida e viagens", "4.520"],
    ["com.ifood", "iFood", "Transporte, comida e viagens", "12.70"],
    ["com.mercadopago.wallet", "Mercado Pago", "Pagamentos", "2.34"],
    ["com.picpay", "PicPay", "Pagamentos", "6.12"],
    ["br.com.bb.android", "Banco do Brasil", "Pagamentos", "11.6"],
    ["com.google.android.apps.authenticator2", "Authenticator", "Ferramentas", "7.0"],
    ["com.google.android.calendar", "Agenda", "Ferramentas", "2025.44"],
    ["com.microsoft.office.word", "Word", "Ferramentas", "16.0"],
    ["com.canva.editor", "Canva", "Vídeo e foto", "2.300"],
    ["com.instagram.barcelona", "Threads (beta)", "Redes sociais e lives", "352.0"],
    ["com.viber.voip", "Viber", "Mensagens", "23.1"],
    ["jp.naver.line.android", "LINE", "Mensagens", "15.6"],
    ["com.kakao.talk", "KakaoTalk", "Mensagens", "25.9"],
    ["com.tinder", "Tinder", "Encontros", "15.20"],
    ["com.bumble.app", "Bumble", "Encontros", "5.400"],
    ["com.discord", "Discord", "Mensagens", "278.0"],
    ["com.twitch.android.app", "Twitch", "Redes sociais e lives", "22.0"],
    ["tv.twitch.android.viewer", "Twitch Viewer", "Redes sociais e lives", "22.0"],
    ["com.google.android.apps.youtube.music", "YouTube Music", "Música, vídeo e leitura", "8.0"],
    ["com.deezer.android.tv", "Deezer", "Música, vídeo e leitura", "7.0"],
    ["com.netflix.mediaclient", "Netflix", "Música, vídeo e leitura", "8.140"],
    ["com.duolingo", "Duolingo", "Ferramentas", "6.40"],
    ["com.adobe.reader", "Adobe Reader", "Ferramentas", "25.0"],
    ["com.waze", "Waze", "Transporte, comida e viagens", "5.4"],
    ["com.samsung.android.messaging", "Mensagens", "Mensagens", "15.0"],
    ["com.whatsapp.w4b.plus", "WhatsApp Business Plus", "Mensagens", "2.26"],
    ["com.zhiliaoapp.musically.plus", "TikTok Plus", "Redes sociais e lives", "41.4"],
    ["com.google.android.apps.translate", "Tradutor", "Ferramentas", "9.3"],
    ["com.dropbox.android", "Dropbox", "Ferramentas", "412.0"],
  ];
  const temApps = (d.prepare("SELECT COUNT(*) c FROM apps_catalogo").get() as any).c > 0;
  const ia = d.prepare("INSERT INTO apps_catalogo (pacote,nome,categoria,versao,created_at) VALUES (?,?,?,?,?)");
  if (!temApps) for (const a of apps) ia.run(a[0], a[1], a[2], a[3], agora);

  const autos: [string, string, string, string, string | null][] = [
    ["aquecimento-tiktok", "Aquecimento de conta com curtidas e seguir", "TikTok", "Navega por vídeos com curtida e follow aleatórios, em ritmo humano, até a duração escolhida.", "41"],
    ["publicar-tiktok", "Publicar vídeo no TikTok", "TikTok", "Publica o primeiro vídeo da galeria com legenda, capa e rótulo de IA; confere a publicação.", "47"],
    ["lives-tiktok", "Entrar em lives por palavra-chave", "TikTok", "Busca lives pelo termo, curte e comenta com texto personalizado.", null],
    ["excluir-videos-tiktok", "Excluir todos os vídeos da conta", "TikTok", "Remove todos os vídeos publicados e os visíveis só para o dono.", "41"],
    ["comentar-tiktok", "Comentar por probabilidade", "TikTok", "Comenta conforme probabilidade e conteúdo, com link e filtro opcional.", "47"],
    ["aquecimento-instagram", "Aquecimento de conta", "Instagram", "Rola feed e stories com pausas e curtidas aleatórias.", null],
    ["publicar-instagram", "Publicar foto ou reels", "Instagram", "Publica mídia da galeria com legenda.", null],
    ["seguir-instagram", "Seguir por palavra-chave", "Instagram", "Busca perfis pelo termo e segue dentro do limite definido.", null],
    ["aquecimento-whatsapp", "Aquecimento com duração", "WhatsApp", "Navega por conversas, status e canais com estratégia para conta nova ou antiga.", "2.26"],
    ["registrar-whatsapp", "Registro de WhatsApp Business", "WhatsApp", "Pede código, preenche nome, categoria e descrição, confirma e abre conversas.", "2.26"],
    ["contato-whatsapp", "Adicionar contatos em lote", "WhatsApp", "Importa e adiciona contatos da lista.", null],
    ["aquecimento-youtube", "Aquecimento assistindo e inscrição", "YouTube", "Assiste vídeos, inscreve e comenta por probabilidade.", null],
    ["aquecimento-x", "Aquecimento de conta", "X", "Rola timeline, curte e reposta com intervalo aleatório.", null],
    ["postar-x", "Postar texto", "X", "Publica texto com mídia opcional.", null],
    ["aquecimento-line", "Aquecimento", "LINE", "Abre chats e navega com pausas.", null],
    ["aquecimento-facebook", "Aquecimento de conta", "Facebook", "Rola feed e reage com probabilidade.", null],
  ];
  const temAuto = (d.prepare("SELECT COUNT(*) c FROM automacoes").get() as any).c > 0;
  const ib = d.prepare("INSERT INTO automacoes (slug,nome,plataforma,descricao,versao_app,created_at) VALUES (?,?,?,?,?,?)");
  if (!temAuto) for (const a of autos) ib.run(a[0], a[1], a[2], a[3], a[4], agora);

  const amostras: [string, string, string, number, number][] = [
    ["Lr Variedades", "Kit organizador de gaveta", "Para você", 18, 4590],
    ["Lr Variedades", "Suporte de celular veicular", "Para você", 16, 2990],
    ["MAPE", "Sérum facial 30 ml", "Beleza", 20, 5990],
    ["MAPE", "Máscara de hidratação", "Beleza", 15, 3990],
    ["Casa Nova", "Pote hermético 1,5 L", "Alimentos", 12, 2490],
    ["Casa Nova", "Tábua de corte", "Outros", 14, 3290],
  ];
  const temAmostras = (d.prepare("SELECT COUNT(*) c FROM amostras").get() as any).c > 0;
  const ic = d.prepare("INSERT INTO amostras (loja,produto,categoria,comissao_pct,preco_cents,created_at) VALUES (?,?,?,?,?,?)");
  if (!temAmostras) for (const a of amostras) ic.run(a[0], a[1], a[2], a[3], a[4], agora);

  const guias: [string, string, string, number][] = [
    ["Comece por aqui", "Sua primeira LIVE em 5 passos", "Alugue o aparelho, ligue os avisos, conecte o TikTok, coloque o vídeo na câmera, ligue as proteções e entre ao vivo.", 1],
    ["Comece por aqui", "LIVE gravada em 5 passos", "Envie o vídeo, valide o áudio, selecione o aparelho, inicie a injeção e abra o TikTok para transmitir.", 2],
    ["Resolver problemas", "A tela não abre", "Verifique o plano ativo, reinicie o aparelho e tente novamente em outro navegador.", 3],
    ["Resolver problemas", "Vídeo sem som", "Troque o arquivo por um com áudio; a LIVE fica muda quando o vídeo não tem som.", 4],
    ["Vendas e alertas", "Ligar avisos de venda", "Ative as notificações no app do celular e envie um teste.", 5],
    ["Vendas e alertas", "Exportar vendas", "Na Central da LIVE, abra o painel de vendas e exporte em CSV.", 6],
    ["Conta", "Renovar com saldo", "Adicione saldo e toque em renovar no card do aparelho.", 7],
    ["Conta", "Instalar no celular", "Abra o painel no navegador do celular e escolha adicionar à tela de início.", 8],
    ["Segurança", "Ativar dois fatores", "Em segurança da conta, escolha app autenticador e confirme com senha e código.", 9],
    ["Segurança", "Sair de todos os aparelhos", "Em segurança da conta, toque em sair de todos os aparelhos.", 10],
    ["Automação", "Rodar em lote", "Selecione aparelhos, escolha a tarefa e confirme o lote de até 16.", 11],
    ["Automação", "Entender falhas", "O log de cada execução mostra o passo interrompido e o motivo.", 12],
  ];
  const temGuias = (d.prepare("SELECT COUNT(*) c FROM guias").get() as any).c > 0;
  const id = d.prepare("INSERT INTO guias (categoria,titulo,corpo,ordem) VALUES (?,?,?,?)");
  if (!temGuias) for (const g of guias) id.run(g[0], g[1], g[2], g[3]);
}
