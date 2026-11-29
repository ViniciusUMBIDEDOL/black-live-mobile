// Painel demo da Black Live Mobile. Dados fictícios; troque pelas chamadas do seu back end.
(() => {
  const C = window.BLM_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const usd = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Navegação entre telas: ?view=login | dash | purchase
  const params = new URLSearchParams(location.search);
  const show = (view) => {
    $$('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== view; });
    const u = new URL(location.href);
    u.searchParams.set('view', view);
    history.replaceState(null, '', u);
  };
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go)));
  $('#login-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); show('dash'); });

  const toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { t.hidden = true; }, 2600);
  };

  // ---------- Compra ----------
  const PLANS = C.PLANS || {};
  const NAMES = { teste: 'Teste de 2 dias', mensal: 'Mensal', trimestral: '90 dias', anual: 'Anual' };
  let plan = PLANS[params.get('plan')] ? params.get('plan') : 'anual';
  let qty = Math.max(1, parseInt(params.get('qty'), 10) || 1);
  const plansBox = $('#buy-plans');
  const renderBuy = () => {
    const p = PLANS[plan];
    if (!p) return;
    if (p.maxQty) qty = Math.min(qty, p.maxQty);
    plansBox.innerHTML = Object.entries(PLANS).map(([k, v]) => `
      <button type="button" class="plan" role="radio" aria-checked="${k === plan}" data-plan="${k}">
        <b>${NAMES[k] || k}${k === 'anual' ? '<span class="tag">Mais escolhido</span>' : ''}</b>
        <small>${v.per}</small>
        <span class="plan__p">US$ ${usd(v.price)}</span>
      </button>`).join('');
    $('#buy-qty').textContent = qty;
    $('#buy-total').textContent = `US$ ${usd(p.total * qty)} ${p.totalLabel}`;
  };
  plansBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plan]');
    if (b) { plan = b.dataset.plan; renderBuy(); }
  });
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => {
    qty = Math.max(1, Math.min(PLANS[plan].maxQty || 99, qty + Number(b.dataset.q)));
    renderBuy();
  }));
  $$('.seg button').forEach((b) => b.addEventListener('click', () => {
    $$('.seg button').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  }));
  // Aqui entra o seu checkout (Stripe). No demo, só avisa.
  $('#buy-go').addEventListener('click', () => toast('Demo: conecte aqui o checkout do seu back end.'));
  renderBuy();

  // ---------- Celulares ----------
  const PHONES = [
    { id: 1, name: 'Loja da Ana · 01', country: 'BR', status: 'live', up: '312 h', exp: '18/12', app: 'TikTok Shop', viewers: 1284 },
    { id: 2, name: 'Loja da Ana · 02', country: 'BR', status: 'live', up: '41 h', exp: '18/12', app: 'TikTok Shop', viewers: 412 },
    { id: 3, name: 'Afiliados · MX 03', country: 'MX', status: 'warn', up: '9 h', exp: '04/01', app: 'TikTok', viewers: 0 },
    { id: 4, name: 'Agência Norte · 04', country: 'BR', status: 'live', up: '6 h', exp: '22/12', app: 'TikTok Shop', viewers: 233 },
    { id: 5, name: 'Agência Norte · 05', country: 'BR', status: 'live', up: '6 h', exp: '22/12', app: 'Shopee', viewers: 0 },
    { id: 6, name: 'Afiliados · MX 06', country: 'MX', status: 'live', up: '27 h', exp: '04/01', app: 'TikTok', viewers: 96 },
    { id: 7, name: 'Lives noite · 07', country: 'TH', status: 'live', up: '3 h', exp: '01/12', app: 'TikTok Shop', viewers: 58 },
    { id: 8, name: 'Testes · 08', country: 'US', status: 'off', up: '', exp: '01/12', app: '', viewers: 0 },
  ];
  const ST = { live: ['st--live', 'Ao vivo'], warn: ['st--warn', 'Pediu verificação'], off: ['', 'Desligado'] };
  let sel = 1;
  const renderPhones = () => {
    $('#phones').innerHTML = PHONES.map((p) => `
      <tr data-id="${p.id}" class="${p.id === sel ? 'is-sel' : ''}" tabindex="0">
        <td>${p.name}</td><td><span class="flag">${p.country}</span></td>
        <td><span class="st ${ST[p.status][0]}">${ST[p.status][1]}${p.up ? ` · ${p.up}` : ''}</span></td>
        <td class="muted">${p.exp}</td>
      </tr>`).join('');
    const p = PHONES.find((x) => x.id === sel);
    const screen = p.status === 'off'
      ? `<div class="screen screen--off"><div class="screen__in">Celular desligado</div></div>`
      : `<div class="screen"><div class="screen__in">
          <div class="screen__top">${p.viewers ? '<span class="screen__live">LIVE</span>' : `<span>${p.app}</span>`}<span>${p.viewers ? `${p.viewers.toLocaleString('pt-BR')} assistindo` : '12:40'}</span></div>
          ${p.status === 'warn' ? '<div class="screen__prod">Confirme que é você para continuar.</div>' : ''}
          ${p.viewers ? `<div class="screen__chat"><span>bia: chegou o kit?</span><span>leo: quero o azul</span><div class="screen__prod">Kit verão · US$ 19,90</div></div>` : '<div></div>'}
        </div></div>`;
    $('#detail').innerHTML = `
      <div class="detail__head"><h2>${p.name}</h2><span class="flag">${p.country}</span></div>
      ${screen}
      <div class="actions">
        <button class="btn btn--accent btn--sm" data-act="Abrir tela">Abrir tela</button>
        <button class="btn btn--ghost btn--sm" data-act="Reiniciar">Reiniciar</button>
        <button class="btn btn--ghost btn--sm" data-act="Backup">Fazer backup</button>
        <button class="btn btn--ghost btn--sm" data-act="Compartilhar">Compartilhar tela</button>
      </div>
      <div class="toggles">
        <div class="tg"><span>Encerrar a live se houver violação</span><button class="sw" role="switch" aria-checked="true" aria-label="Encerrar a live se houver violação"></button></div>
        <div class="tg"><span>Tela preta após 30 s sem vídeo</span><button class="sw" role="switch" aria-checked="false" aria-label="Tela preta após 30 s sem vídeo"></button></div>
        <div class="tg"><span>Avisar quando pedir verificação</span><button class="sw" role="switch" aria-checked="true" aria-label="Avisar quando pedir verificação"></button></div>
      </div>`;
  };
  const phones = $('#phones');
  const pick = (tr) => { if (tr) { sel = Number(tr.dataset.id); renderPhones(); } };
  phones.addEventListener('click', (e) => pick(e.target.closest('tr')));
  phones.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target.closest('tr')); } });
  $('#detail').addEventListener('click', (e) => {
    const sw = e.target.closest('.sw');
    if (sw) sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
    const a = e.target.closest('[data-act]');
    if (a) toast(`Demo: “${a.dataset.act}” vai chamar o seu back end.`);
  });
  renderPhones();

  // Abas do menu lateral
  $$('.side__item').forEach((b) => b.addEventListener('click', () => {
    $$('.side__item').forEach((x) => x.classList.toggle('is-on', x === b));
    $$('[data-tab-panel]').forEach((p) => { p.hidden = p.dataset.tabPanel !== b.dataset.tab; });
    $('#tab-title').textContent = b.textContent;
  }));

  show(['login', 'dash', 'purchase'].includes(params.get('view')) ? params.get('view') : 'login');
})();
