// Black Live Mobile — tudo o que você vai trocar ao ligar a sua lógica fica aqui.
// Os botões da página usam data-action="..." e recebem o link correspondente de LINKS.
window.BLM_CONFIG = {
  LINKS: {
    // Painel (back end na Cloudflare). Quando comprar o domínio, troque só esta base.
    login: 'https://black-live-mobile-app.rodas75-fsa.workers.dev/login',
    purchase: 'https://black-live-mobile-app.rodas75-fsa.workers.dev/checkout', // os botões de plano somam ?plan=…&qty=1
    'play-store': '#',
    'app-store': '#',
    'delete-account': '#',
  },
  SOCIAL: { instagram: '#', youtube: '#', tiktok: '#', facebook: '#' },

  // Fim da promoção (horário de Brasília). null esconde o contador e o selo.
  PROMO_END: '2026-11-30T23:59:00-03:00',

  // Preços em dólar, por celular. "total" é o valor cobrado por período.
  PLANS: {
    teste: {
      price: 5.49, per: 'pagamento único, 2 dias', total: 5.49, totalLabel: 'por 2 dias',
      badge: 'Uma vez por conta, sem renovação',
      text: 'Um celular com todas as ferramentas por 2 dias. Se assinar depois, continua com o mesmo celular.',
      cta: 'Testar por 2 dias', maxQty: 1,
    },
    mensal: {
      price: 49.99, per: 'por celular / mês', total: 49.99, totalLabel: 'por mês',
      badge: 'Cancele quando quiser',
      text: 'Cobrança todo mês. Sem fidelidade: cancele no painel quando quiser.',
      cta: 'Assinar o mensal',
    },
    trimestral: {
      price: 39.99, per: 'por celular / mês', total: 119.98, totalLabel: 'a cada 90 dias',
      badge: 'Economize 20%',
      text: 'Cobrança a cada 90 dias. Mesmo celular, mesmas ferramentas, 20% mais barato que o mensal.',
      cta: 'Assinar 90 dias',
    },
    anual: {
      price: 29.99, per: 'por celular / mês', total: 359.88, totalLabel: 'por ano',
      badge: '40% de desconto na Black Friday · o mais escolhido',
      text: 'Cobrança uma vez por ano. Economia de US$ 240 por celular no ano, comparado ao mensal.',
      cta: 'Assinar o anual',
    },
  },
};
