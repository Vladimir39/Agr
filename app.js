/* Прототип агрегатора: общая логика. Без зависимостей и сборки. */
(function () {
  const P = window.PROTO;
  const t = (k, vars) => (P.t[k] || k).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v]) ?? '');
  const ic = P.icon;
  const qs = new URLSearchParams(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NB = ' ';
  const rub = (n) => n.toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many; if (b > 1 && b < 5) return few; if (b === 1) return one; return many;
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Хранилище избранного (с запасным вариантом в памяти) ---------- */
  let memFavs = [];
  const favs = {
    get() { try { const v = JSON.parse(localStorage.getItem('proto.favs') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return memFavs; } },
    set(list) { memFavs = list; try { localStorage.setItem('proto.favs', JSON.stringify(list)); } catch (e) { /* приватный режим */ } },
    has(id) { return this.get().includes(id); },
    toggle(id) { const l = this.get(); const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.unshift(id); this.set(l); return i < 0; },
  };
  // Демо-режим для показа: ?demo=favs заполняет избранное
  if (qs.get('demo') === 'favs') favs.set(['t1', 's2', 'i1', 'e1', 'c1']);

  /* ---------- Выбранное место поездки (стартовая страница) ----------
     ?city=<id> выигрывает и запоминается; без него — сохранённый выбор; иначе вся область. */
  const trip = {
    get() {
      const q = qs.get('city');
      if (q && P.place(q)) { this.set(q); return P.place(q); }
      try { const v = localStorage.getItem('proto.city'); if (v && P.place(v)) return P.place(v); } catch (e) { /* приватный режим */ }
      return P.regionPlace;
    },
    set(id) { try { localStorage.setItem('proto.city', id); } catch (e) { /* приватный режим */ } },
  };

  /* ---------- Ссылки и типы ---------- */
  const href = (o) => (o.type === 'own' ? 'offer-own.html' : o.type === 'partner' ? 'offer-partner.html' : 'info.html') + '?id=' + o.id;
  const badge = (type, lg) => {
    const map = { own: ['badge--own', 'check', 'source.own'], partner: ['badge--partner', 'external', 'source.partner'], info: ['badge--info', 'info', 'source.info'] };
    const [cls, icon, key] = map[type];
    return `<span class="badge ${cls}${lg ? ' badge--lg' : ''}" data-i18n="${key}">${ic(icon)}${t(key)}</span>`;
  };
  const priceHTML = (o) => {
    if (o.type === 'info' || !o.price) return `<span class="price--none">${o.cat === 'sights' ? 'Часы, адрес, как добраться' : 'Адрес и часы работы'}</span>`;
    const from = o.type === 'partner' ? t('price.from') + ' ' : '';
    return `<span class="price">${from}${rub(o.price)} <small>${t(o.unit)}</small></span>`;
  };
  const media = (o, cls = '') => o.img
    ? `<img src="${P.img[o.img]}" alt="" loading="eager" style="object-position:${o.pos || 'center'}" class="${cls}">`
    : `<div class="card__tile" style="--tile-c:var(${o.type === 'own' ? '--c-accent-ink' : o.type === 'partner' ? '--c-partner' : '--c-info'})">${ic(o.tile || P.cat(o.cat).icon)}</div>`;

  const heartBtn = (o, extra = '') => {
    const on = favs.has(o.id);
    return `<button class="heart ${extra}" type="button" data-fav="${o.id}" aria-pressed="${on}" aria-label="${on ? t('fav.remove') : t('fav.add')}: ${esc(o.title)}">${ic('heart')}</button>`;
  };

  const cardHTML = (o) => `
    <article class="card" data-id="${o.id}">
      <div class="card__media">${media(o)}</div>
      ${heartBtn(o)}
      <div class="card__body">
        <div>${badge(o.type)}</div>
        <h3 class="card__title"><a href="${href(o)}">${esc(o.title)}</a></h3>
        <p class="card__meta"><span>${ic('pin')}${esc(o.place)}</span>${o.dur ? `<span>${ic(o.cat === 'events' ? 'calendar' : 'clock')}${esc(o.dur)}</span>` : ''}</p>
        <div class="card__foot">${priceHTML(o)}</div>
        ${o.type === 'partner' ? `<p class="card__source">Предложение от: ${esc(o.provider)}</p>` : ''}
      </div>
    </article>`;

  /* ---------- Иконки в статичной разметке ---------- */
  const hydrateIcons = (root = document) => $$('[data-icon]', root).forEach((el) => {
    el.insertAdjacentHTML('afterbegin', ic(el.dataset.icon, el.dataset.iconCls || ''));
    el.removeAttribute('data-icon');
  });

  /* ---------- Шапка и подвал ---------- */
  function renderChrome() {
    const page = document.body.dataset.page;
    const header = $('[data-header]');
    if (header) {
      header.outerHTML = `
      <header class="site-header">
        <div class="container site-header__row">
          <a class="logo" href="home.html" title="Логотип-заглушка: у продукта пока нет названия">
            <span class="logo__mark">${ic('compass')}</span>
            <span class="logo__name" data-i18n="app.name">${t('app.name')}</span>
          </a>
          <a class="city-chip" href="index.html" aria-label="${t('city.label')}: ${esc(trip.get().name)}. ${t('city.change')}">
            ${ic('pin', 'icon--sm')}<span class="city-chip__name">${esc(trip.get().name)}</span><span class="city-chip__change">${t('city.change')}</span>
          </a>
          ${page !== 'home' ? `
          <form class="search header-search" action="search.html" role="search">
            ${ic('search')}
            <label class="visually-hidden" for="hq">Поиск</label>
            <input id="hq" name="q" type="search" placeholder="${t('search.placeholder')}" data-i18n-placeholder="search.placeholder" value="${esc(qs.get('q') || '')}">
          </form>` : ''}
          <nav class="header-actions" aria-label="Основное">
            <a class="fav-link" href="favorites.html" ${page === 'favorites' ? 'aria-current="page"' : ''}>
              ${ic('heart')}<span class="fav-link__text" data-i18n="nav.favorites">${t('nav.favorites')}</span>
              <span class="count-badge" data-fav-count hidden></span>
            </a>
          </nav>
        </div>
      </header>`;
    }
    const footer = $('[data-footer]');
    if (footer) {
      footer.outerHTML = `
      <footer class="site-footer">
        <div class="container site-footer__row">
          <span class="proto-note">${ic('info', 'icon--sm')}Кликабельный прототип. Названия, цены и часы работы вымышленные, оплата не проводится.</span>
          <a href="#" data-stub="ranking">Как формируется выдача</a>
        </div>
      </footer>`;
    }
    updateFavCount();
  }

  function updateFavCount(bump) {
    const n = favs.get().length;
    $$('[data-fav-count]').forEach((el) => {
      el.hidden = n === 0; el.textContent = n;
      el.setAttribute('aria-label', n + ' в избранном');
      if (bump && !reduceMotion) { el.classList.add('is-bumped'); setTimeout(() => el.classList.remove('is-bumped'), 180); }
    });
  }

  /* ---------- Тост ---------- */
  let toastTimer;
  function toast(msg, link) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${link.href}">${esc(link.text)}</a>` : ''}`;
    requestAnimationFrame(() => el.classList.add('is-shown'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 3200);
  }

  /* ---------- Делегирование кликов ---------- */
  document.addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      const id = fav.dataset.fav; const o = P.byId(id);
      const on = favs.toggle(id);
      $$(`[data-fav="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? t('fav.remove') : t('fav.add')) + ': ' + o.title); });
      updateFavCount(true);
      if (document.body.dataset.page === 'favorites') setTimeout(renderFavorites, 250);
      else toast(on ? t('fav.added') : t('fav.removed'), on ? { href: 'favorites.html', text: t('fav.open') } : null);
      return;
    }
    const stub = e.target.closest('[data-stub]');
    if (stub) {
      e.preventDefault();
      const msgs = {
        ranking: 'Заглушка: здесь будут принципы сортировки выдачи (текст после проверки юристом).',
        filter: 'В прототипе этот фильтр не работает. Работают «Бронь здесь» и «До 2 000 ₽».',
        registry: 'Заглушка: ссылка на запись гида в реестре.',
        gallery: 'В прототипе галерея не листается.',
        locate: 'В прототипе геолокация не используется.',
      };
      toast(msgs[stub.dataset.stub] || 'Заглушка прототипа');
    }
  });

  /* =========================================================
     Карта-схема Калининградской области (не настоящая карта)
     ========================================================= */
  const MAP_W = 1000, MAP_H = 680;
  const mapSVG = (vb, route) => `
    <svg class="map__base" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-600" y="-200" width="2200" height="1100" fill="var(--map-land)"/>
      <path fill="var(--map-forest)" d="M170 300c30-30 120-40 170-20s40 60-20 70-170 0-150-50Z M520 330c40-20 120-10 140 20s-40 50-100 40-70-45-40-60Z M610 520c50-25 150-15 170 20s-60 60-120 50-90-50-50-70Z M180 470c30-10 70 0 70 20s-40 30-70 20-25-32 0-40Z"/>
      <path fill="var(--map-water)" stroke="var(--map-water-line)" stroke-width="1.5" d="M-600 -200H760L708 0C650 70 560 150 452 236C430 246 400 244 370 238C330 232 300 230 262 234C220 238 175 240 140 246C126 262 120 300 112 340C106 372 100 394 96 404C80 440 50 490 0 548L-600 860Z"/>
      <path fill="var(--map-water)" stroke="var(--map-water-line)" stroke-width="1.5" d="M722 0C664 74 574 156 470 246C500 262 540 272 590 276C650 280 700 272 760 284C820 296 870 300 915 288C935 230 950 160 968 90C975 55 985 25 992 0Z"/>
      <path fill="var(--map-water)" stroke="var(--map-water-line)" stroke-width="1.5" d="M104 412C150 418 200 420 250 424C290 428 318 436 336 446C322 470 290 486 250 500C200 520 150 548 100 580C60 606 30 628 -600 1000V880L0 566C30 530 62 478 104 412Z"/>
      <path fill="none" stroke="var(--map-forest)" stroke-width="7" stroke-linecap="round" d="M714 2C656 74 566 154 461 240"/>
      <path fill="none" stroke="var(--map-water)" stroke-width="6" stroke-linecap="round" d="M336 446C360 438 380 432 405 430C440 428 470 440 520 436C600 430 680 446 760 440C840 434 920 446 1400 440"/>
      <g fill="none" stroke="var(--map-road)" stroke-width="3.5" stroke-linecap="round">
        <path d="M405 425C420 360 435 300 446 252"/><path d="M405 425C370 350 330 290 300 242"/><path d="M405 425C300 420 200 410 100 402"/>
        <path d="M405 425C300 380 200 320 138 272"/><path d="M405 425C520 400 700 390 1400 380"/><path d="M405 425C420 520 440 600 450 680"/>
        <path d="M300 242C350 246 400 248 446 252"/><path d="M452 246C560 152 650 74 712 0" stroke-dasharray="7 6" stroke-width="3"/>
      </g>
      <ellipse cx="408" cy="428" rx="44" ry="30" fill="var(--map-land-2)"/>
      <ellipse cx="446" cy="254" rx="16" ry="10" fill="var(--map-land-2)"/>
      <ellipse cx="300" cy="244" rx="15" ry="9" fill="var(--map-land-2)"/>
      ${route ? `<polyline points="${route.map(([x, y]) => `${x * 10},${y * 6.8}`).join(' ')}" fill="none" stroke="var(--c-ink)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 9"/>` : ''}
      <g class="map__labels">
        <text class="map__label--sea" x="190" y="120">Балтийское море</text>
        <text class="map__label--sea" x="745" y="170">Куршский залив</text>
        <text class="map__label--sea" x="70" y="560" transform="rotate(-34 70 560)">Калининградский залив</text>
        <text class="map__label" x="368" y="482">Калининград</text>
        <text class="map__label" x="466" y="276">Зеленоградск</text>
        <text class="map__label" x="246" y="276">Светлогорск</text>
        <text class="map__label" x="150" y="300">Янтарный</text>
        <text class="map__label" x="112" y="392">Балтийск</text>
        <text class="map__label" x="590" y="96" transform="rotate(-42 590 96)">Куршская коса</text>
      </g>
    </svg>`;

  function pinHTML(o, opts) {
    const kind = (['tours', 'events', 'sights'].includes(o.cat) && o.img) ? 'photo' : (o.price ? 'price' : 'dot');
    const label = `${o.title}, ${o.type === 'own' ? t('source.own') : o.type === 'partner' ? t('source.partner') : t('source.info')}`;
    let inner;
    if (kind === 'photo') inner = `<img class="pin__img" src="${P.img[o.img]}" alt="" style="object-position:${o.pos || 'center'}">`;
    else if (kind === 'price') inner = `<span class="pin__tag">${o.type === 'partner' ? 'от ' : ''}${rub(o.price)}</span>`;
    else inner = `<span class="pin__tag">${ic(o.tile || P.cat(o.cat).icon, 'icon--sm')}</span>`;
    return `<button class="pin pin--${kind}" type="button" data-pin="${o.id}" aria-label="${esc(label)}" ${opts.static ? 'tabindex="-1"' : ''}>${inner}</button>`;
  }

  function renderMap(el, { offers, vb = { x: 0, y: 0, w: MAP_W, h: MAP_H }, route, active, onSelect, controls = true, isStatic = false, fit = null }) {
    el.classList.add('map');
    el.innerHTML = mapSVG(vb, route) +
      `<div class="map__layer">${offers.map((o) => pinHTML(o, { static: isStatic })).join('')}</div>` +
      (controls ? `<div class="map__controls"><button class="icon-btn" type="button" aria-label="Приблизить" data-stub="locate">${ic('plus')}</button><button class="icon-btn" type="button" aria-label="Отдалить" data-stub="locate">${ic('minus')}</button><button class="icon-btn" type="button" aria-label="Где я" data-stub="locate">${ic('locate')}</button></div>` : '') +
      `<span class="map__stub-note">${t('map.stub')}</span>`;
    // fit: вписать все пины в видимую область с отступами в пикселях (сверху место под пин, снизу под сноску)
    const fitView = (W, H) => {
      const pts = offers.map((o) => [o.x, o.y]).concat(fit.points || []); const xs = pts.map((p) => p[0] * 10), ys = pts.map((p) => p[1] * 6.8);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const { top, right, bottom, left, minW } = fit;
      const bw = Math.max(maxX - minX, 1), bh = Math.max(maxY - minY, 1);
      let s = Math.min((W - left - right) / bw, (H - top - bottom) / bh, W / minW);
      vb = { w: W / s, h: H / s, x: 0, y: 0 };
      vb.x = minX - left / s - ((W - left - right) / s - bw) / 2;
      vb.y = minY - top / s - ((H - top - bottom) / s - bh) / 2;
      $('svg.map__base', el).setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    };
    const place = () => {
      const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      if (fit) fitView(W, H);
      const s = Math.max(W / vb.w, H / vb.h); const ox = (W - vb.w * s) / 2, oy = (H - vb.h * s) / 2;
      $$('[data-pin]', el).forEach((b) => {
        const o = P.byId(b.dataset.pin);
        b.style.left = (ox + (o.x * 10 - vb.x) * s) + 'px';
        b.style.top = (oy + (o.y * 6.8 - vb.y) * s) + 'px';
      });
    };
    place();
    if (el._ro) el._ro.disconnect();
    if ('ResizeObserver' in window) { el._ro = new ResizeObserver(place); el._ro.observe(el); } else addEventListener('resize', place);
    const setActive = (id) => $$('[data-pin]', el).forEach((b) => b.classList.toggle('is-active', b.dataset.pin === id));
    if (active) setActive(active);
    el._onSelect = onSelect ? (id) => { setActive(id); onSelect(id); } : null;
    if (!el._bound) { el._bound = true; el.addEventListener('click', (e) => { const b = e.target.closest('[data-pin]'); if (b && el._onSelect) el._onSelect(b.dataset.pin); }); }
    return { setActive, el };
  }

  /* =========================================================
     Страницы
     ========================================================= */

  /* ---------- Главная ---------- */
  function renderHome() {
    const place = trip.get();
    const catsT = $('#cats-t');
    if (catsT && place.id !== P.regionPlace.id) catsT.textContent = t('home.cats.title.to', { to: place.to });
    $('[data-cats]').innerHTML = P.catTiles.map((tile) => {
      const c = P.cat(tile.id);
      const dots = c.how.map((h) => `<span class="dot dot--${h}" title="${t('source.' + h + '.long')}">${ic(h === 'own' ? 'check' : h === 'partner' ? 'external' : 'info')}</span>`).join('');
      return `<a class="cat" href="search.html?cat=${c.id}" style="--span:${tile.span};--img-h:${tile.h};--img-r:${tile.r};--img-b:${tile.b}">
        <span class="cat__name">${c.name}</span>
        <span class="cat__how" aria-label="${c.how.map((h) => t('source.' + h + '.long')).join(', ')}">${dots}</span>
        <img class="cat__img" src="${tile.img}" alt="" loading="eager">
      </a>`;
    }).join('');
    $('[data-popular]').innerHTML = P.popular.map((id) => cardHTML(P.byId(id))).join('');
    $$('[data-badge]').forEach((el) => { el.outerHTML = badge(el.dataset.badge, el.hasAttribute('data-lg')); });
    const teaser = $('[data-map-teaser]');
    if (teaser) {
      const pins = ['t1', 'i2', 's2', 's1', 'i1', 't4', 'tr1', 'f1'].map(P.byId);
      renderMap(teaser, { offers: pins, controls: false, isStatic: true, vb: innerWidth > 640 ? { x: -300, y: 0, w: 1290, h: 540 } : { x: 60, y: 0, w: 560, h: 620 } });
    }
  }

  /* ---------- Выдача ---------- */
  function renderSearch() {
    const cat = qs.get('cat');
    const q = (qs.get('q') || '').trim();
    const state = { view: qs.get('view') === 'map' ? 'map' : 'list', own: qs.get('own') === '1', cheap: false, sort: 'pop', active: qs.get('pin') || null };
    const c = cat ? P.cat(cat) : null;
    const base = P.offers.filter((o) => (c ? o.cat === c.id : true) && (q ? (o.title + ' ' + o.place).toLowerCase().includes(q.toLowerCase()) : true));
    const root = $('[data-results]');

    $('[data-tabs]').innerHTML = P.categories.map((x) => `<a href="search.html?cat=${x.id}${state.view === 'map' ? '&view=map' : ''}" ${c && c.id === x.id ? 'aria-current="page"' : ''}>${ic(x.icon)}${x.name}</a>`).join('');
    $('[data-title]').textContent = c ? c.name : q ? t('results.query', { q }) : t('results.all');
    document.title = ($('[data-title]').textContent) + ' — прототип агрегатора';

    const listEl = $('[data-list]'), mapEl = $('[data-map]'), countEl = $('[data-count]');
    let map;

    function filtered() {
      let l = base.filter((o) => (!state.own || o.type === 'own') && (!state.cheap || (o.price && o.price <= 2000)));
      if (state.sort === 'cheap') l = [...l].sort((a, b) => (a.price || 9e9) - (b.price || 9e9));
      if (state.sort === 'exp') l = [...l].sort((a, b) => (b.price || 0) - (a.price || 0));
      return l;
    }

    function draw() {
      const l = filtered();
      countEl.textContent = `${l.length} ${plural(l.length, t('results.count.one'), t('results.count.few'), t('results.count.many'))}`;
      root.classList.toggle('results--map', state.view === 'map');
      $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
      $('[data-own]').setAttribute('aria-pressed', state.own);
      $('[data-cheap]').setAttribute('aria-pressed', state.cheap);

      if (!l.length) {
        const msg = q && !base.length ? t('results.empty.query', { q }) : state.own ? t('results.empty.own') : 'Попробуйте снять фильтры, чтобы увидеть больше предложений.';
        listEl.innerHTML = `<div class="empty" role="status">
          <span class="empty__icon">${ic('search')}</span>
          <h2>${t('results.empty.title')}</h2><p>${esc(msg)}</p>
          ${base.length ? `<button class="btn btn--primary" type="button" data-reset>${t('results.empty.reset')}</button>` : `<a class="btn btn--primary" href="home.html">На главную</a>`}
        </div>`;
        root.classList.remove('results--map');
        return;
      }
      listEl.innerHTML = `<div class="offer-grid">${l.map(cardHTML).join('')}</div>`;
      if (state.view === 'map') {
        if (!state.active || !l.find((o) => o.id === state.active)) state.active = l[0].id;
        if (innerWidth > 900) mapEl.style.height = Math.max(480, innerHeight - mapEl.getBoundingClientRect().top - 24) + 'px'; else mapEl.style.height = '';
        map = renderMap(mapEl, { offers: l, active: state.active, route: null, onSelect: select, fit: { top: 90, right: 100, bottom: 170, left: 60, minW: 380 } });
        mapEl.insertAdjacentHTML('beforeend', '<div class="callout" data-callout></div>');
        fillCallout(state.active, false);
        highlight(state.active);
      }
    }

    function fillCallout(id, animate = true) {
      const box = $('[data-callout]', mapEl); const o = P.byId(id); if (!box || !o) return;
      const put = () => {
        box.innerHTML = `
          <div class="callout__media">${media(o)}</div>
          <div class="callout__body">
            <div>${badge(o.type)}</div>
            <a class="callout__title" href="${href(o)}" style="text-decoration:none">${esc(o.title)}</a>
            <div class="card__meta"><span>${ic('pin')}${esc(o.place)}</span></div>
            <div>${priceHTML(o)}</div>
          </div>
          <a class="callout__go ${o.type === 'partner' ? 'callout__go--partner' : o.type === 'info' ? 'callout__go--info' : ''}" href="${href(o)}" aria-label="${t('cta.open')}: ${esc(o.title)}">${ic('arrow', 'icon--lg')}</a>`;
        box.classList.remove('is-swapping');
      };
      if (animate && !reduceMotion) { box.classList.add('is-swapping'); setTimeout(put, 120); } else put();
    }
    function highlight(id) {
      $$('.card', listEl).forEach((cEl) => cEl.classList.toggle('is-linked', cEl.dataset.id === id));
    }
    function select(id) {
      state.active = id; fillCallout(id); highlight(id);
      const card = $(`.card[data-id="${id}"]`, listEl);
      if (card && innerWidth > 900) card.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    // Наведение на карточку подсвечивает пин
    listEl.addEventListener('pointerover', (e) => { const cEl = e.target.closest('.card'); if (cEl && map) $$('[data-pin]', mapEl).forEach((b) => b.classList.toggle('is-hot', b.dataset.pin === cEl.dataset.id)); });
    listEl.addEventListener('pointerleave', () => $$('[data-pin]', mapEl).forEach((b) => b.classList.remove('is-hot')));

    document.addEventListener('click', (e) => {
      const v = e.target.closest('[data-view]'); if (v) { state.view = v.dataset.view; syncURL(); draw(); return; }
      if (e.target.closest('[data-own]')) { state.own = !state.own; syncURL(); draw(); return; }
      if (e.target.closest('[data-cheap]')) { state.cheap = !state.cheap; draw(); return; }
      if (e.target.closest('[data-reset]')) { state.own = false; state.cheap = false; syncURL(); draw(); }
    });
    $('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; draw(); });
    function syncURL() {
      const p = new URLSearchParams(); if (cat) p.set('cat', cat); if (q) p.set('q', q);
      if (state.view === 'map') p.set('view', 'map'); if (state.own) p.set('own', '1');
      history.replaceState(null, '', '?' + p.toString());
    }
    draw();
  }

  /* ---------- Общие части страницы предложения ---------- */
  const others = { hero: ['tour', 'villa'], tour: ['hero', 'villa'], villa: ['room', 'tour'], room: ['villa', 'hero'], food: ['hero', 'event'], event: ['hero', 'food'] };
  function galleryHTML(o) {
    if (!o.img) return `<div class="gallery" style="grid-template-columns:1fr;grid-template-rows:1fr;height:clamp(200px,24vw,300px)"><div>${media(o)}</div></div>`;
    const [a, b] = others[o.img];
    return `<div class="gallery">
      <div>${media(o)}</div>
      <div><img src="${P.img[a]}" alt=""></div>
      <div><img src="${P.img[b]}" alt=""><button class="gallery__count" type="button" data-stub="gallery">${ic('list', 'icon--sm')}Все фото</button></div>
    </div>`;
  }
  const backHTML = (o) => `<a class="back-link" href="search.html?cat=${o.cat}">${ic('back', 'icon--sm')}${P.cat(o.cat).name}</a>`;
  const titleHTML = (o) => `
    <div class="offer__title-row">
      <div>${badge(o.type, true)}<h1 class="offer__title">${esc(o.title)}</h1></div>
      ${heartBtn(o, 'heart--inline')}
    </div>
    <p class="offer__place"><span>${ic('pin')}${esc(o.place)}</span>${o.dur ? `<span>${ic(o.cat === 'events' ? 'calendar' : 'clock')}${esc(o.dur)}</span>` : ''}</p>`;
  const factsHTML = (items) => `<div class="facts">${items.filter(Boolean).map(([icon, k, v]) => `<div class="fact">${ic(icon)}<span class="fact__label">${k}</span><span class="fact__value">${esc(v)}</span></div>`).join('')}</div>`;
  function mountMiniMap(o) {
    const el = $('[data-minimap]'); if (!el) return;
    renderMap(el, { offers: [o], route: o.route, active: o.id, controls: false, isStatic: true,
      fit: { top: 80, right: 40, bottom: 40, left: 40, minW: o.route ? 560 : 720, points: o.route } });
  }

  /* ---------- Своё предложение ---------- */
  function renderOwn() {
    const o = P.byId(qs.get('id')) || P.byId('t1');
    document.title = o.title + ' — прототип';
    const isNight = o.unit === 'per.night', isTrip = o.unit === 'per.trip';
    const days = []; const now = new Date(); now.setHours(12, 0, 0, 0);
    for (let i = 1; i <= 5; i++) { const d = new Date(now); d.setDate(d.getDate() + i); days.push(d); }
    const wd = (d) => d.toLocaleDateString('ru-RU', { weekday: 'short' });
    const dm = (d) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
    const slots = isNight ? [] : isTrip ? [['10:30', 'рейс утром'], ['18:45', 'рейс вечером']] : [['09:00', 'утро'], ['13:00', 'день']];
    const st = { d: 0, s: 0, n: isNight ? 2 : (o.cat === 'tours' || o.cat === 'events') ? 2 : 1 };
    const nLabel = isNight ? 'Ночей' : 'Человек';
    const nWord = (n) => isNight ? plural(n, 'ночь', 'ночи', 'ночей') : plural(n, 'человек', 'человека', 'человек');

    $('[data-offer]').innerHTML = `
      ${backHTML(o)}
      ${galleryHTML(o)}
      <div class="offer__grid">
        <div>
          ${titleHTML(o)}
          ${factsHTML([
            o.cat === 'stay' ? ['stay', 'Размещение', o.group] : ['clock', o.cat === 'events' ? 'Когда' : 'Длительность', o.dur],
            o.cat !== 'stay' && o.group ? ['users', 'Группа', o.group] : o.cat === 'stay' ? ['wave', 'До моря', o.dur] : null,
            o.lang ? ['lang', 'Язык', o.lang] : ['ruble', 'Цена', 'фиксированная'],
            ['pin', o.cat === 'stay' ? 'Где' : 'Встреча', o.meet],
          ])}
          <section class="block">
            <div class="guide">
              <span class="guide__avatar" aria-hidden="true">${esc(o.guide.replace(/^(Хозяйка|Хозяин|Служба|Мастерская|Камерный оркестр)\s*/, '').replace(/[«»]/g, '').split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span>
              <div>
                <div class="guide__name">${esc(o.guide)}</div>
                <div class="guide__check">${ic('shield', 'icon--sm')}${o.cat === 'tours' ? 'Гид проверен' : 'Поставщик проверен'} · <a href="#" data-stub="registry">${o.cat === 'tours' ? 'запись в реестре' : 'подробнее'}</a></div>
              </div>
            </div>
          </section>
          <section class="block"><h2>Описание</h2><div class="prose">${o.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>
          <section class="block"><h2>${o.route ? 'Маршрут' : 'На карте'}</h2><div class="mini-map" data-minimap></div></section>
          <section class="block"><h2>Условия отмены</h2>
            <div class="note">${ic('info')}<span>Текст-заглушка: бесплатная отмена до 24 часов до начала, позже возврат по правилам поставщика. Настоящие условия появятся после решения по оферте.</span></div>
          </section>
        </div>
        <aside class="panel" aria-label="Бронирование">
          <div class="panel__price">${rub(o.price)} <small>${t(o.unit)}</small></div>
          <div>
            <span class="panel__label" id="dl">${isNight ? 'Заезд' : 'Дата'}</span>
            <div class="days" role="group" aria-labelledby="dl">
              ${days.map((d, i) => `<button class="day" type="button" data-day="${i}" aria-pressed="${i === 0}" ${i === 3 ? 'disabled aria-label="' + dm(d) + ', мест нет"' : ''}><span class="day__wd">${wd(d)}</span><span class="day__d">${d.getDate()}</span></button>`).join('')}
            </div>
          </div>
          ${slots.length ? `<div><span class="panel__label" id="sl">Время</span>
            <div class="slots" role="group" aria-labelledby="sl">${slots.map(([tm, lb], i) => `<button class="slot" type="button" data-slot="${i}" aria-pressed="${i === 0}">${tm} <small>${lb}</small></button>`).join('')}</div></div>` : ''}
          ${!isTrip ? `<div><span class="panel__label" id="nl">${nLabel}</span>
            <div class="stepper" role="group" aria-labelledby="nl"><button type="button" data-step="-1" aria-label="Меньше">${ic('minus')}</button><output data-n aria-live="polite"></output><button type="button" data-step="1" aria-label="Больше">${ic('plus')}</button></div></div>` : ''}
          <div class="total"><span class="muted" data-total-l></span><strong data-total></strong></div>
          <a class="btn btn--primary btn--lg btn--block" data-book href="#">${t('cta.book')}</a>
          <p class="panel__fine">Подтверждение сразу, оплата здесь</p>
        </aside>
      </div>`;
    document.body.classList.add('has-mobile-bar');
    $('[data-mobilebar]').innerHTML = `<div><div class="price">${rub(o.price)} <small>${t(o.unit)}</small></div><div class="card__source" data-mb-sum></div></div><a class="btn btn--primary" data-book href="#">${t('cta.book')}</a>`;

    const sync = () => {
      $$('[data-day]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.day === st.d));
      $$('[data-slot]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.slot === st.s));
      const nEl = $('[data-n]'); if (nEl) nEl.textContent = `${st.n} ${nWord(st.n)}`;
      const minus = $('[data-step="-1"]'), plus = $('[data-step="1"]');
      if (minus) minus.disabled = st.n <= 1; if (plus) plus.disabled = st.n >= (isNight ? 14 : 12);
      const total = isTrip ? o.price : o.price * st.n;
      $('[data-total-l]').textContent = isTrip ? 'Итого за поездку' : `${rub(o.price)} × ${st.n} ${nWord(st.n)}`;
      $('[data-total]').textContent = rub(total);
      const d = days[st.d]; const slot = slots[st.s];
      const sum = `${wd(d)}, ${dm(d)}${slot ? ' · ' + slot[0] : ''}${isTrip ? '' : ' · ' + st.n + ' ' + nWord(st.n)}`;
      $('[data-mb-sum]').textContent = sum;
      const p = new URLSearchParams({ id: o.id, d: d.toISOString().slice(0, 10), s: slot ? slot[0] : '', n: isTrip ? 1 : st.n });
      $$('[data-book]').forEach((a) => { a.href = 'booking.html?' + p.toString(); });
    };
    document.addEventListener('click', (e) => {
      const d = e.target.closest('[data-day]'); if (d && !d.disabled) { st.d = +d.dataset.day; sync(); }
      const s = e.target.closest('[data-slot]'); if (s) { st.s = +s.dataset.slot; sync(); }
      const n = e.target.closest('[data-step]'); if (n && !n.disabled) { st.n = Math.max(1, st.n + +n.dataset.step); sync(); }
    });
    sync(); mountMiniMap(o);
  }

  /* ---------- Партнёрское предложение ---------- */
  function renderPartner() {
    const o = P.byId(qs.get('id')) || P.byId('s2');
    document.title = o.title + ' — прототип';
    $('[data-offer]').innerHTML = `
      ${backHTML(o)}
      ${galleryHTML(o)}
      <div class="offer__grid">
        <div>
          ${titleHTML(o)}
          ${factsHTML([
            o.stars ? ['stay', 'Тип', 'Отель, ' + o.stars] : ['info', 'Категория', P.cat(o.cat).name],
            o.cat === 'stay' ? ['wave', 'До моря', o.dur] : ['clock', 'Когда', o.dur],
            o.group ? ['check', 'Включено', o.group] : null,
            ['external', 'Бронь', 'у партнёра'],
          ])}
          <section class="block"><h2>Описание</h2><div class="prose">${o.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>
          <section class="block"><h2>На карте</h2><div class="mini-map" data-minimap></div></section>
        </div>
        <aside class="panel" aria-label="Предложение партнёра">
          <div class="panel__price">${t('price.from')} ${rub(o.price)} <small>${t(o.unit)}</small></div>
          <p class="muted" style="font-size:var(--fs-sm);margin-top:-12px">Точная цена и наличие на сайте партнёра</p>
          <div class="source-line">
            <span class="source-line__logo">${ic(P.cat(o.cat).icon)}</span>
            <div><div class="source-line__k">Предложение от:</div><div class="source-line__v">${esc(o.provider)}</div></div>
          </div>
          <div class="note note--partner">${ic('info')}<span>Бронирование и оплата на стороне партнёра. Отмена и возврат по его правилам.</span></div>
          <button class="btn btn--partner btn--lg btn--block" type="button" data-go-partner>${t('cta.partner')} ${ic('external')}</button>
        </aside>
      </div>
      <dialog class="modal" data-modal aria-labelledby="mt">
        <div class="modal__body">
          <span class="modal__icon">${ic('external', 'icon--lg')}</span>
          <h2 id="mt">Вы переходите на сайт партнёра</h2>
          <p>«${esc(o.provider)}» откроется в новой вкладке. Бронирование, оплата и отмена проходят там, по правилам партнёра.</p>
          <p>Предложение останется в избранном, если вы его сохранили.</p>
        </div>
        <div class="modal__actions">
          <a class="btn btn--partner btn--lg btn--block" href="partner.html?id=${o.id}" data-close>Перейти на сайт партнёра ${ic('external')}</a>
          <button class="btn btn--ghost btn--lg btn--block" type="button" data-close autofocus>Остаться здесь</button>
        </div>
      </dialog>`;
    document.body.classList.add('has-mobile-bar');
    $('[data-mobilebar]').innerHTML = `<div><div class="price">${t('price.from')} ${rub(o.price)} <small>${t(o.unit)}</small></div><div class="card__source">${esc(o.provider)}</div></div><button class="btn btn--partner" type="button" data-go-partner>${t('cta.partner')} ${ic('external')}</button>`;
    const dlg = $('[data-modal]');
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-go-partner]')) { dlg.showModal(); return; }
      if (e.target.closest('[data-close]')) { dlg.close(); return; }
      if (e.target === dlg) dlg.close(); // клик по подложке
    });
    if (qs.get('modal') === '1') dlg.showModal();
    mountMiniMap(o);
  }

  /* ---------- Справка ---------- */
  function renderInfo() {
    const o = P.byId(qs.get('id')) || P.byId('i1');
    document.title = o.title + ' — прототип';
    const tours = (o.tours || []).map(P.byId).filter(Boolean);
    $('[data-offer]').innerHTML = `
      ${backHTML(o)}
      ${galleryHTML(o)}
      <div class="offer__grid">
        <div>
          ${titleHTML(o)}
          <section class="block"><h2>Об этом месте</h2><div class="prose">${o.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>
          ${o.hours ? `<section class="block"><h2>Часы работы</h2><ul class="list-plain hours">${o.hours.map(([d, h]) => `<li><span>${d}</span><strong>${h}</strong></li>`).join('')}</ul><p class="muted" style="font-size:var(--fs-xs);margin-top:8px">Часы указаны для примера.</p></section>` : ''}
          <section class="block" id="route"><h2>Адрес</h2><p class="muted" style="margin-bottom:12px">${esc(o.address || o.place)}</p><div class="mini-map" data-minimap></div></section>
          ${tours.length ? `<section class="block" id="tours"><h2>Экскурсии сюда</h2><div class="offer-grid">${tours.map(cardHTML).join('')}</div></section>` : ''}
        </div>
        <aside class="panel" aria-label="Справка">
          <div>${badge('info')}</div>
          <p class="muted" style="font-size:var(--fs-sm)">Это справочная карточка: здесь ничего не бронируется. ${tours.length ? 'Сходить с гидом можно на экскурсии ниже.' : ''}</p>
          ${o.hours ? `<div class="fact"><span class="fact__label">Сегодня</span><span class="fact__value">${o.hours[0][1]}</span></div>` : ''}
          <button class="btn btn--primary btn--lg btn--block" type="button" data-route>${ic('compass')}${t('cta.route')}</button>
          <div class="note" data-route-note hidden>${ic('info')}<span>В настоящем сервисе здесь откроется маршрут в приложении карт. В прототипе маршрута нет.</span></div>
          ${tours.length ? `<a class="btn btn--ghost btn--block" href="#tours">Экскурсии сюда · ${tours.length}</a>` : ''}
        </aside>
      </div>`;
    document.body.classList.add('has-mobile-bar');
    $('[data-mobilebar]').innerHTML = `<div>${badge('info')}</div><button class="btn btn--primary" type="button" data-route>${ic('compass')}${t('cta.route')}</button>`;
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-route]')) { const n = $('[data-route-note]'); n.hidden = false; n.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); }
    });
    mountMiniMap(o);
  }

  /* ---------- Оформление брони ---------- */
  function bookingData() {
    const o = P.byId(qs.get('id')) || P.byId('t1');
    const n = Math.max(1, +qs.get('n') || 2);
    const d = qs.get('d') ? new Date(qs.get('d') + 'T12:00:00') : new Date(Date.now() + 864e5);
    const date = d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    const isNight = o.unit === 'per.night', isTrip = o.unit === 'per.trip';
    const nWord = isNight ? plural(n, 'ночь', 'ночи', 'ночей') : plural(n, 'человек', 'человека', 'человек');
    const total = isTrip ? o.price : o.price * n;
    return { o, n, date, slot: qs.get('s'), isNight, isTrip, nWord, total };
  }
  const summaryHTML = (b) => `
    <div class="summary">
      <div class="summary__media">${media(b.o)}</div>
      <div>
        ${badge('own')}
        <div class="summary__title">${esc(b.o.title)}</div>
        <dl>
          <dt>${b.isNight ? 'Заезд' : 'Когда'}</dt><dd>${b.date}${b.slot ? ', ' + esc(b.slot) : ''}</dd>
          ${b.isTrip ? '' : `<dt>${b.isNight ? 'Ночей' : 'Гостей'}</dt><dd>${b.n} ${b.nWord}</dd>`}
          <dt>${b.o.cat === 'tours' ? 'Встреча' : 'Где'}</dt><dd>${esc(b.o.meet || b.o.place)}</dd>
        </dl>
      </div>
    </div>`;

  function renderBooking() {
    const b = bookingData();
    document.title = 'Оформление брони — прототип';
    $('[data-checkout]').innerHTML = `
      <a class="back-link" href="offer-own.html?id=${b.o.id}">${ic('back', 'icon--sm')}Изменить дату или состав</a>
      <h1>Оформление брони</h1>
      ${summaryHTML(b)}
      <form class="form" novalidate data-form>
        <h2>Контакты</h2>
        <div class="fields-2">
          <div class="field" data-field="name">
            <label for="name">Имя и фамилия</label>
            <input id="name" name="name" autocomplete="name" value="Мария Иванова" required aria-describedby="name-err">
            <span class="field__error" id="name-err">${ic('info', 'icon--sm')}Напишите, на кого оформить бронь</span>
          </div>
          <div class="field" data-field="phone">
            <label for="phone">Телефон</label>
            <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="+7 900 000-00-00" required aria-describedby="phone-hint phone-err">
            <span class="field__hint" id="phone-hint">Пришлём подтверждение по SMS</span>
            <span class="field__error" id="phone-err">${ic('info', 'icon--sm')}Проверьте номер: нужно 11 цифр, начиная с +7</span>
          </div>
        </div>
        <div class="checkout__total">
          <div><div class="checkout__lines">${b.isTrip ? 'Фиксированная цена' : `${rub(b.o.price)} × ${b.n} ${b.nWord}`}</div><div style="font-weight:600">Итого</div></div>
          <strong>${rub(b.total)}</strong>
        </div>
        <div class="pay-note">${ic('info')}<span>Оплата в прототипе не проводится. В настоящем сервисе здесь будет оплата картой или СБП.</span></div>
        <button class="btn btn--primary btn--lg btn--block" type="submit" data-submit>Подтвердить</button>
      </form>`;
    const form = $('[data-form]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim(); const phone = form.phone.value.replace(/\D/g, '');
      const fName = $('[data-field="name"]'), fPhone = $('[data-field="phone"]');
      fName.classList.toggle('is-invalid', name.length < 2); form.name.setAttribute('aria-invalid', name.length < 2);
      fPhone.classList.toggle('is-invalid', phone.length !== 11); form.phone.setAttribute('aria-invalid', phone.length !== 11);
      const bad = $('.is-invalid input', form); if (bad) { bad.focus(); return; }
      const btn = $('[data-submit]'); btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Подтверждаем…';
      setTimeout(() => { location.href = 'confirm.html' + location.search; }, 800);
    });
    $$('input', form).forEach((i) => i.addEventListener('input', () => { i.closest('.field').classList.remove('is-invalid'); i.removeAttribute('aria-invalid'); }));
  }

  /* ---------- Подтверждение ---------- */
  function renderConfirm() {
    const b = bookingData();
    const no = 'К-' + String(240000 + (b.o.id.charCodeAt(0) * 37 + b.n * 101) % 9999).padStart(6, '0');
    $('[data-confirm]').innerHTML = `
      <div class="success" role="status">
        <span class="success__mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
        <h1>Бронь подтверждена</h1>
        <span class="order-no"><span>Заказ</span>№ ${no}</span>
      </div>
      ${summaryHTML(b)}
      <div class="checkout__total" style="margin-top:var(--s-6)"><span style="font-weight:600">Итого</span><strong>${rub(b.total)}</strong></div>
      <div class="note" style="margin-top:var(--s-5)">${ic('info')}<span>Это прототип: бронь не создана, деньги не списаны. В настоящем сервисе подтверждение и чек придут по SMS, а бронь появится в профиле.</span></div>
      <div class="actions">
        <a class="btn btn--primary btn--lg" href="home.html">На главную</a>
        <a class="btn btn--ghost btn--lg" href="favorites.html">${ic('heart')}Избранное</a>
      </div>`;
  }

  /* ---------- Избранное ---------- */
  function renderFavorites() {
    const root = $('[data-favs]');
    const list = favs.get().map(P.byId).filter(Boolean);
    $('[data-fav-sub]').textContent = list.length ? `${list.length} ${plural(list.length, 'предложение', 'предложения', 'предложений')}. Бейдж показывает, где бронировать.` : '';
    if (!list.length) {
      root.innerHTML = `<div class="empty" style="margin-top:var(--s-8)" role="status">
        <span class="empty__icon">${ic('heart')}</span>
        <h2>Здесь пока пусто</h2>
        <p>Нажмите на сердечко на любой карточке, и предложение появится здесь. Аккаунт для этого не нужен.</p>
        <a class="btn btn--primary" href="home.html#popular">Смотреть популярное</a>
      </div>`;
      return;
    }
    root.innerHTML = P.categories.map((c) => {
      const items = list.filter((o) => o.cat === c.id);
      if (!items.length) return '';
      return `<section class="fav-group"><h2>${ic(c.icon)}${c.name}</h2><div class="offer-grid">${items.map(cardHTML).join('')}</div></section>`;
    }).join('');
  }

  /* ---------- Заглушка партнёра ---------- */
  function renderPartnerStub() {
    const o = P.byId(qs.get('id')) || P.byId('s2');
    $('[data-stub-name]').textContent = o.provider;
    $('[data-stub-offer]').textContent = o.title;
    $('[data-stub-back]').href = 'offer-partner.html?id=' + o.id;
  }

  /* ---------- Стартовая страница: регион и место ---------- */
  function renderStart() {
    const imgs = { a: $('[data-bg="a"]'), b: $('[data-bg="b"]') };
    let front = 'a';
    let bgTimer = 0;
    // Смена фона: второй слой проявляется поверх, затем становится главным (кроссфейд, без сдвигов)
    const setBg = (src) => {
      if (!src || imgs[front].getAttribute('src') === src) return;
      const back = front === 'a' ? 'b' : 'a';
      const el = imgs[back];
      const show = () => { imgs[front].classList.remove('is-shown'); el.classList.add('is-shown'); front = back; };
      el.onload = show; el.src = src;
      if (el.complete) show();
    };
    const hoverBg = (src) => { clearTimeout(bgTimer); bgTimer = setTimeout(() => setBg(src), 90); };

    // ?region=<id> — для показа состояния «скоро» в прототипе
    let regionId = P.regions.some((r) => r.id === qs.get('region')) ? qs.get('region') : 'kaliningrad-oblast';
    const live = P.regions.find((r) => r.live);
    const regionsEl = $('[data-regions]');
    const bodyEl = $('[data-region-body]');
    const wrap = $('[data-places-wrap]');
    const countFor = (pl) => P.offers.filter((o) => o.place.includes(pl.match)).length;

    const drawRegions = () => {
      regionsEl.innerHTML = P.regions.map((r) => `
        <li><button class="region ${r.id === regionId ? 'is-active' : ''}" type="button" data-region="${r.id}" aria-pressed="${r.id === regionId}">
          <span class="region__dot" aria-hidden="true"></span>
          <span class="region__name">${esc(r.name)}</span>${r.live ? '' : `<span class="region__soon">${t('start.soon')}</span>`}
        </button></li>`).join('');
      const r = P.regions.find((x) => x.id === regionId);
      bodyEl.innerHTML = r.live
        ? `<p class="start__lead">${esc(r.lead)}</p>
           <a class="btn btn--primary btn--lg" href="home.html?city=${r.id}" data-pick="${r.id}">${t('start.all')}${ic('arrow')}</a>`
        : `<p class="start__lead"><strong>${t('start.soon.title', { name: esc(r.name) })}.</strong> ${t('start.soon.text')}</p>
           <button class="btn btn--on-photo btn--lg" type="button" data-region-back>${ic('back')}${t('start.soon.back')}</button>`;
      wrap.hidden = !r.live;
      setBg(r.live ? (P.place(currentPlace) || P.places[0]).img : r.img);
    };

    let currentPlace = 'kosa';
    $('[data-places]').innerHTML = P.places.map((pl) => {
      const n = countFor(pl);
      return `<li><a class="place" href="home.html?city=${pl.id}" data-pick="${pl.id}" data-img="${pl.img}">
        <img class="place__img" src="${pl.img}" alt="" loading="eager">
        ${n ? `<span class="place__count">${n} ${plural(n, t('results.count.one'), t('results.count.few'), t('results.count.many'))}</span>` : ''}
        <span class="place__text">
          <span class="place__name">${esc(pl.name)}</span>
          <span class="place__sub">${esc(pl.sub)}</span>
        </span>
      </a></li>`;
    }).join('');
    $$('.place').forEach((a) => {
      a.classList.toggle('is-current', a.dataset.pick === currentPlace);
      const on = () => { currentPlace = a.dataset.pick; $$('.place').forEach((x) => x.classList.toggle('is-current', x === a)); hoverBg(a.dataset.img); };
      a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
      a.addEventListener('focus', on);
    });

    document.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick]');
      if (pick) trip.set(pick.dataset.pick);
      const reg = e.target.closest('[data-region]');
      if (reg) { regionId = reg.dataset.region; drawRegions(); }
      if (e.target.closest('[data-region-back]')) { regionId = live.id; drawRegions(); $(`[data-region="${live.id}"]`).focus(); }
      const arrow = e.target.closest('[data-scroll]');
      if (arrow) {
        const list = $('[data-places]');
        list.scrollBy({ left: Number(arrow.dataset.scroll) * list.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
    drawRegions();
  }

  /* ---------- Запуск ---------- */
  renderChrome();
  hydrateIcons();
  const pages = { start: renderStart, home: renderHome, search: renderSearch, own: renderOwn, partner: renderPartner, info: renderInfo, booking: renderBooking, confirm: renderConfirm, favorites: renderFavorites, 'partner-stub': renderPartnerStub };
  (pages[document.body.dataset.page] || (() => {}))();
})();
