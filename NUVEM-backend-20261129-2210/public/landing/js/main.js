(() => {
  const C = window.BLM_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  // Tema: escuro (padrão) ou branco, lembrado no navegador
  const root = document.documentElement;
  const syncTheme = () => $$('[data-theme-toggle]').forEach((b) => {
    const light = root.dataset.theme === 'light';
    b.setAttribute('aria-checked', String(light));
    b.title = light ? 'Versão branca (clique para a preta)' : 'Versão preta (clique para a branca)';
  });
  $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
    const light = root.dataset.theme !== 'light';
    if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
    try { localStorage.setItem('blm-theme', light ? 'light' : 'dark'); } catch (e) {}
    syncTheme();
  }));
  syncTheme();

  // Links dos botões (vêm de js/config.js)
  $$('[data-action]').forEach((a) => {
    let url = C.LINKS && C.LINKS[a.dataset.action];
    if (!url || url === '#') return;
    // links relativos (ex.: 'painel/') funcionam também dentro das páginas de guia
    if (!/^([a-z]+:|\/|#)/i.test(url)) url = (window.BLM_BASE || '') + url;
    // botões de plano levam o plano escolhido para a compra
    if (a.dataset.plan) {
      const u = new URL(url, location.href);
      u.searchParams.set('plan', a.dataset.plan);
      u.searchParams.set('qty', '1');
      url = u.href;
    }
    a.href = url;
  });
  $$('[data-social]').forEach((a) => {
    const url = C.SOCIAL && C.SOCIAL[a.dataset.social];
    if (url && url !== '#') a.href = url;
  });
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Abas de "Para quem é"
  const tabs = $$('[role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  // Promoção: contador e avisos somem depois da data
  const promoLive = C.PROMO_END && Date.now() < new Date(C.PROMO_END).getTime();
  const cd = $('[data-countdown]');
  if (cd && promoLive) {
    cd.hidden = false;
    const end = new Date(C.PROMO_END).getTime();
    const pad = (n) => String(n).padStart(2, '0');
    const t = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      $('[data-cd-d]', cd).textContent = Math.floor(s / 86400);
      $('[data-cd-h]', cd).textContent = pad(Math.floor(s / 3600) % 24);
      $('[data-cd-m]', cd).textContent = pad(Math.floor(s / 60) % 60);
    };
    t();
    setInterval(t, 30000);
  }
  if (!promoLive) $$('[data-promo]').forEach((el) => { el.hidden = true; });

  // Entradas suaves ao rolar
  const items = $$('.head, .uc, .tile, .bento__col, .store, .phones3, .minutes, .vs__card, .trial, .plan, .incl, .feats li, .browser, .bigcard, .steps li, .gcards li, .acc details, .final__card');
  if ('IntersectionObserver' in window) {
    items.forEach((el) => el.classList.add('rv'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach((el) => io.observe(el));
  }
})();
