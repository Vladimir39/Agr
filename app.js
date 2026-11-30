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

  /* ---------- Тема из настроек кабинета (light | dark; без значения — как в системе) ---------- */
  const theme = {
    get() { try { return localStorage.getItem('proto.theme') || 'system'; } catch (e) { return 'system'; } },
    set(v) { try { if (v === 'system') localStorage.removeItem('proto.theme'); else localStorage.setItem('proto.theme', v); } catch (e) { /* приватный режим */ } this.apply(v); },
    apply(v) { if (v === 'light' || v === 'dark') document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; },
  };
  theme.apply(theme.get());

  /* ---------- Даты относительно сегодняшнего дня (демо-данные не устаревают) ---------- */
  const DAY = 864e5;
  const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
  const dOff = (n) => new Date(today().getTime() + n * DAY);
  const fmt = (d, o) => d.toLocaleDateString('ru-RU', o || { day: 'numeric', month: 'long' });
  const fmtWd = (d) => fmt(d, { weekday: 'short', day: 'numeric', month: 'long' });
  const range = (a, b) => (a.getMonth() === b.getMonth() ? `${a.getDate()}–${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`);
  const nightsW = (n) => plural(n, 'ночь', 'ночи', 'ночей');
  const peopleW = (n) => plural(n, 'человек', 'человека', 'человек');
  const guestsW = (n) => plural(n, 'гость', 'гостя', 'гостей');
  const panosOf = (id) => (P.panos && P.panos[id]) || null;
  const roomsLabel = (n) => `${n} ${plural(n, t('pano.room.one'), t('pano.room.few'), t('pano.room.many'))}`;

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

  const panoTag = (o) => panosOf(o.id) ? `<span class="media-tag" title="${t('pano.open')}: ${roomsLabel(panosOf(o.id).length)}">${ic('pano', 'icon--sm')}${t('pano.badge')}</span>` : '';
  const cardHTML = (o) => `
    <article class="card" data-id="${o.id}">
      <div class="card__media">${media(o)}${panoTag(o)}</div>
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
            <a class="nav-link" href="supplier.html" data-i18n="nav.partners">${t('nav.partners')}</a>
            <a class="fav-link" href="favorites.html" ${page === 'favorites' ? 'aria-current="page"' : ''}>
              ${ic('heart')}<span class="fav-link__text" data-i18n="nav.favorites">${t('nav.favorites')}</span>
              <span class="count-badge" data-fav-count hidden></span>
            </a>
            <a class="profile-link" href="account.html" aria-label="${t('nav.account')}" title="${t('nav.account')}" ${page === 'account' ? 'aria-current="page"' : ''}>${ic('user')}</a>
          </nav>
        </div>
      </header>`;
    }
    const footer = $('[data-footer]');
    if (footer) {
      footer.outerHTML = `
      <footer class="site-footer">
        <div class="container site-footer__row">
          <span class="proto-note">${ic('info', 'icon--sm')}${t('footer.note')}</span>
          <nav class="site-footer__links" aria-label="Подвал">
            <a href="account.html">${t('footer.account')}</a>
            <a href="favorites.html">${t('footer.favorites')}</a>
            <a href="supplier.html">${t('footer.partners')}</a>
            <a href="#" data-stub="ranking">${t('footer.ranking')}</a>
          </nav>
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

  let onFavChange = null; // кабинет перерисовывает вкладку «Избранное»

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
      else if (onFavChange && !on) setTimeout(onFavChange, 250);
      else toast(on ? t('fav.added') : t('fav.removed'), on ? { href: 'favorites.html', text: t('fav.open') } : null);
      return;
    }
    const po = e.target.closest('[data-pano-open]');
    if (po) {
      e.preventDefault();
      const list = po.dataset.panoOpen === 'draft' ? P.wizard.draft.panos.map(([name, img]) => ({ name, img, yaw: 0 })) : panosOf(po.dataset.panoOpen);
      const title = po.dataset.panoOpen === 'draft' ? P.wizard.draft.title : P.byId(po.dataset.panoOpen).title;
      if (list) Pano.open(list, +po.dataset.panoRoom || 0, title, po);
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
        pdf: t('acc.voucher.stub'), review: t('acc.review.stub'), logout: t('acc.stub.logout'), del: t('acc.stub.delete'),
        help: t('sup.stub.help'), edit: t('sup.stub.edit'), account: t('sup.stub.account'),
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
    const [a, b] = o.gallery || others[o.img];
    const panos = panosOf(o.id);
    // Жильё с панорамой: главный кадр — вход в обзор 360°
    const main = panos
      ? `<button class="gallery__pano" type="button" data-pano-open="${o.id}" data-pano-room="0" aria-label="${t('pano.open')}: ${esc(o.title)}, ${roomsLabel(panos.length)}">
          ${media(o)}
          <span class="pano-cta"><span class="pano-cta__icon">${ic('pano', 'icon--lg')}</span><span><span class="pano-cta__title">${t('pano.open')}</span><span class="pano-cta__sub">${roomsLabel(panos.length)} · ${panos.map((r) => r.name.toLowerCase()).join(', ')}</span></span></span>
        </button>`
      : media(o);
    return `<div class="gallery">
      <div>${main}</div>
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
            o.cat !== 'stay' && o.group ? ['users', 'Группа', o.group] : o.cat === 'stay' ? (/моря/.test(o.dur) ? ['wave', 'До моря', o.dur] : ['pin', 'Расположение', o.dur]) : null,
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
          ${panosOf(o.id) ? `<section class="block" id="pano">
            <h2>${t('pano.section')}</h2><p class="muted block__sub">${t('pano.section.sub')}</p>
            <ul class="rooms">${panosOf(o.id).map((r, i) => `<li><button class="room" type="button" data-pano-open="${o.id}" data-pano-room="${i}">
              <span class="room__img" style="background-image:url('${r.img}');background-position:${(50 + (r.yaw || 0) / 3.6).toFixed(1)}% 50%"></span>
              <span class="room__name">${esc(r.name)}</span><span class="room__go">${ic('pano', 'icon--sm')}360°</span>
            </button></li>`).join('')}</ul>
          </section>` : ''}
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
      <div class="note" style="margin-top:var(--s-5)">${ic('info')}<span>Это прототип: деньги не списаны. В настоящем сервисе подтверждение и чек придут по SMS. Бронь уже лежит в личном кабинете, там же билет и отмена.</span></div>
      <div class="actions">
        <a class="btn btn--primary btn--lg" href="account.html#bookings">${ic('ticket')}Мои брони</a>
        <a class="btn btn--ghost btn--lg" href="home.html">На главную</a>
      </div>`;
    // Бронь из прототипа попадает в «Мои брони» (только в этом браузере)
    const d = qs.get('d') ? Math.round((new Date(qs.get('d') + 'T12:00:00') - today()) / DAY) : 1;
    myTrips.add({ no, id: b.o.id, day: d, time: b.slot || '', n: b.n, status: 'confirmed', freeUntil: Math.max(0, d - 1), fresh: true });
  }

  /* ---------- Брони пользователя: демо + созданные в прототипе + отмены ---------- */
  const myTrips = {
    read(k) { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
    write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } },
    add(b) { const l = this.read('proto.trips').filter((x) => x.no !== b.no); l.unshift(b); this.write('proto.trips', l.slice(0, 6)); },
    cancel(no) { const l = this.read('proto.cancelled'); if (!l.includes(no)) l.push(no); this.write('proto.cancelled', l); },
    all() {
      const cancelled = this.read('proto.cancelled');
      return this.read('proto.trips').concat(P.myBookings)
        .filter((b) => P.byId(b.id))
        .map((b) => (cancelled.includes(b.no) && b.status !== 'cancelled' ? { ...b, status: 'cancelled', refundDay: 0, byUser: true } : b));
    },
  };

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

  /* =========================================================
     Обзор 360°: свой просмотрщик на canvas 2D, без библиотек и WebGL.
     Цилиндрическая проекция: каждый узкий столбец экрана — столбец панорамы,
     растянутый по вертикали с учётом угла (как в классических QTVR-просмотрщиках).
     drawImage не читает пиксели, поэтому работает и с file://, и на статическом хостинге.
     Первая версия на CSS 3D отброшена: Chromium теряет тайлы у сильно увеличенных 3D-слоёв.
     ========================================================= */
  const Pano = (() => {
    const FOV_MIN = 50, FOV_MAX = 124;
    let dlg, stage, canvas, ctx, opener, list = [], idx = 0, title = '', img = null;
    let yaw = 0, pitch = 0, fov = 92, alpha = 1;   // yaw в долях оборота, pitch в пикселях панорамы
    let raf = 0, vel = 0, drag = null, hintShown = true, need = false, hintTimer = 0;

    function build() {
      dlg = document.createElement('dialog');
      dlg.className = 'pano';
      dlg.setAttribute('aria-labelledby', 'pano-t');
      dlg.innerHTML = `
        <div class="pano__stage" data-stage tabindex="0" role="application" aria-roledescription="панорама 360°" aria-describedby="pano-help">
          <canvas class="pano__canvas" data-canvas></canvas>
        </div>
        <p class="visually-hidden" id="pano-help">Стрелки поворачивают вид, плюс и минус приближают, Escape закрывает обзор.</p>
        <div class="pano__load" data-load hidden><span class="spinner" aria-hidden="true"></span><span data-load-text>Загружаем панораму…</span></div>
        <div class="pano__top">
          <div class="pano__title"><span class="pano__offer" id="pano-t" data-title></span><span class="pano__room" data-room aria-live="polite"></span></div>
          <button class="pano__btn" type="button" data-close aria-label="${t('pano.close')}">${ic('x', 'icon--lg')}</button>
        </div>
        <div class="pano__hint" data-hint>${ic('drag', 'icon--lg')}<span>${t('pano.hint')}</span></div>
        <div class="pano__zoom" role="group" aria-label="Масштаб">
          <button class="pano__btn" type="button" data-zoom="-1" aria-label="${t('pano.zoomIn')}">${ic('plus')}</button>
          <button class="pano__btn" type="button" data-zoom="1" aria-label="${t('pano.zoomOut')}">${ic('minus')}</button>
        </div>
        <div class="pano__bottom">
          <button class="pano__btn" type="button" data-step="-1" aria-label="${t('pano.prev')}">${ic('chevronL')}</button>
          <div class="pano__rooms" role="group" aria-label="${t('pano.roomsLabel')}" data-rooms></div>
          <button class="pano__btn" type="button" data-step="1" aria-label="${t('pano.next')}">${ic('chevron')}</button>
        </div>
        <p class="pano__note">${t('pano.note')}</p>`;
      document.body.appendChild(dlg);
      stage = $('[data-stage]', dlg); canvas = $('[data-canvas]', dlg); ctx = canvas.getContext('2d');

      dlg.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) dlg.close();
        const z = e.target.closest('[data-zoom]'); if (z) setFov(fov + +z.dataset.zoom * 16);
        const s = e.target.closest('[data-step]'); if (s) show((idx + +s.dataset.step + list.length) % list.length);
        const r = e.target.closest('[data-room-i]'); if (r) show(+r.dataset.roomI);
      });
      dlg.addEventListener('close', () => { cancelAnimationFrame(raf); document.documentElement.classList.remove('is-pano'); if (opener && opener.isConnected) opener.focus(); });
      stage.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        stage.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); hideHint();
        drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vel = 0; stage.classList.add('is-dragging');
      });
      stage.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const now = performance.now(); const f = focal();
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        const dyaw = -dx / f / (2 * Math.PI);           // точка под пальцем остаётся под пальцем
        yaw += dyaw; pitch += dy * radius() / f;
        vel = dyaw / Math.max(1, now - drag.t);
        drag = { x: e.clientX, y: e.clientY, t: now }; apply();
      });
      const end = () => {
        if (!drag) return; drag = null; stage.classList.remove('is-dragging');
        if (reduceMotion || Math.abs(vel) < 0.00002) return;
        // Инерция после броска: скорость гаснет примерно за полсекунды
        let last = performance.now();
        const step = (now) => { const dt = now - last; last = now; yaw += vel * dt; vel *= Math.pow(0.991, dt); apply(); if (Math.abs(vel) > 0.000005) raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
      };
      stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
      stage.addEventListener('wheel', (e) => { e.preventDefault(); hideHint(); setFov(fov * (1 + Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) / 900)); }, { passive: false });
      stage.addEventListener('keydown', (e) => {
        const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (m) { e.preventDefault(); hideHint(); yaw += m[0] / 36; pitch += m[1] * 40; apply(); }
        if (e.key === '+' || e.key === '=') setFov(fov - 12);
        if (e.key === '-') setFov(fov + 12);
      });
      addEventListener('resize', () => { if (dlg.open) apply(); });
    }

    function hideHint() { if (hintShown) { hintShown = false; $('[data-hint]', dlg).classList.add('is-hidden'); } }
    // Самый широкий угол, при котором панорама ещё закрывает кадр по высоте у краёв
    function maxFov() {
      if (!img) return FOV_MAX;
      const w = stage.clientWidth, h = stage.clientHeight, R = img.naturalWidth / (2 * Math.PI), H = img.naturalHeight, cx = w / 2;
      for (let a = FOV_MAX; a > FOV_MIN; a -= 1) { const f = cx / Math.tan(a * Math.PI / 360); if (f * f / Math.hypot(f, cx) * H / R >= h) return a; }
      return FOV_MIN;
    }
    function setFov(v) { fov = Math.min(maxFov(), Math.max(FOV_MIN, v)); apply(); }

    const radius = () => (img ? img.naturalWidth / (2 * Math.PI) : 240);      // радиус цилиндра в пикселях панорамы
    const focal = () => (stage.clientWidth / 2) / Math.tan(fov * Math.PI / 360); // фокус в CSS px

    let queued = false;
    function apply() { need = true; if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } const mx = maxFov(); $$('[data-zoom]', dlg).forEach((b) => { b.disabled = b.dataset.zoom === '-1' ? fov <= FOV_MIN : fov >= mx; }); }

    function draw() {
      if (!need) return; need = false;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const w = stage.clientWidth, h = stage.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0E0D0C'; ctx.fillRect(0, 0, w, h);
      if (!img) return;
      const W = img.naturalWidth, H = img.naturalHeight, R = W / (2 * Math.PI), f = focal(), cx = w / 2, cy = h / 2;
      // наклон ограничен так, чтобы края кадра не уходили за панораму
      const sMin = f * Math.cos(Math.atan(cx / f)) / R;
      const lim = Math.max(0, (H * sMin - h) / 2 / sMin);
      pitch = Math.max(-lim, Math.min(lim, pitch));
      yaw = ((yaw % 1) + 1) % 1;
      ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const sw = 3; // ширина столбца на экране, CSS px
      for (let x = 0; x < w; x += sw) {
        const phi = Math.atan((x + sw / 2 - cx) / f);
        const cos = Math.cos(phi);
        const s = f * cos / R;                               // вертикальный масштаб столбца
        const du = sw * cos * cos / f * R;                   // ширина столбца в пикселях панорамы
        let u = (yaw + phi / (2 * Math.PI)) * W - du / 2; u = ((u % W) + W) % W;
        const top = cy - (H / 2 - pitch) * s, hh = H * s;
        if (u + du <= W) ctx.drawImage(img, u, 0, du, H, x, top, sw + 0.6, hh);
        else { const a = W - u; ctx.drawImage(img, u, 0, a, H, x, top, sw * a / du + 0.6, hh); ctx.drawImage(img, 0, 0, du - a, H, x + sw * a / du, top, sw * (du - a) / du + 0.6, hh); }
      }
      ctx.globalAlpha = 1;
    }

    function fadeIn() {
      if (reduceMotion) { alpha = 1; apply(); return; }
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 220); alpha = 1 - Math.pow(1 - k, 3); need = true; draw(); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function show(i) {
      idx = i; const r = list[i];
      $('[data-room]', dlg).textContent = `${r.name} · ${t('pano.counter', { i: i + 1, n: list.length })}`;
      $$('[data-room-i]', dlg).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.roomI === i));
      const load = $('[data-load]', dlg);
      const next = new Image();
      const tm = setTimeout(() => { load.hidden = false; }, 250);
      next.onload = () => {
        clearTimeout(tm); load.hidden = true; $('[data-load-text]', dlg).textContent = 'Загружаем панораму…';
        img = next; yaw = 0.5 + (r.yaw || 0) / 360; pitch = 0; alpha = 0; cancelAnimationFrame(raf); raf = 0; vel = 0;
        fov = Math.min(fov, maxFov()); fadeIn();
      };
      next.onerror = () => { clearTimeout(tm); load.hidden = false; $('[data-load-text]', dlg).textContent = 'Не удалось загрузить панораму. Проверьте интернет и откройте комнату ещё раз.'; };
      next.src = r.img;
    }

    return {
      open(l, i, ttl, from) {
        if (!dlg) build();
        list = l; title = ttl; opener = from || document.activeElement;
        $('[data-title]', dlg).textContent = title;
        $('[data-rooms]', dlg).innerHTML = list.map((r, k) => `<button class="pano__room-btn" type="button" data-room-i="${k}" aria-pressed="false">
          <span class="pano__thumb" style="background-image:url('${r.img}');background-position:${(50 + (r.yaw || 0) / 3.6).toFixed(1)}% 50%"></span><span>${esc(r.name)}</span></button>`).join('');
        $$('[data-step]', dlg).forEach((b) => { b.hidden = list.length < 2; });
        hintShown = true; $('[data-hint]', dlg).classList.remove('is-hidden');
        fov = innerWidth < 640 ? 96 : FOV_MAX; img = null;
        clearTimeout(hintTimer); hintTimer = setTimeout(hideHint, 4000);
        dlg.showModal(); document.documentElement.classList.add('is-pano');
        apply(); show(i); stage.focus();
      },
    };
  })();

  /* =========================================================
     Общие части кабинетов
     ========================================================= */
  const statusChip = (kind, text) => {
    const icons = { ok: 'checkCircle', wait: 'hourglass', partner: 'external', done: 'check', cancel: 'x', draft: 'edit', fix: 'info', mod: 'clock' };
    return `<span class="status status--${kind}">${ic(icons[kind] || 'info', 'icon--sm')}${esc(text)}</span>`;
  };
  const stars = (n) => `<span class="stars" aria-label="${n} из 5">${Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? 'is-on' : ''}">${ic('star', 'icon--sm')}</span>`).join('')}</span>`;
  // Условный QR-код: детерминированный узор из номера заказа (не настоящий код)
  const fakeQR = (seed) => {
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const n = 25, cells = [];
    const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >>> 16) % 2) cells.push(`M${x} ${y}h1v1h-1z`);
    }
    const eye = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    return `<svg class="qr" viewBox="-2 -2 29 29" role="img" aria-label="Условный QR-код заказа"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><path fill="#1C1916" fill-rule="evenodd" d="${eye(0, 0)}${eye(n - 7, 0)}${eye(0, n - 7)}${cells.join('')}"/></svg>`;
  };
  const sideLink = (href, icon, label, count, current, extra = '') =>
    `<a class="side__link" href="${href}" ${current ? 'aria-current="page"' : ''} ${extra}>${ic(icon)}<span>${label}</span>${count != null && count !== '' ? `<span class="side__count">${count}</span>` : ''}</a>`;

  /* =========================================================
     Кабинет пользователя
     ========================================================= */
  function renderAccount() {
    const root = $('[data-account]');
    const sections = ['bookings', 'past', 'favorites', 'profile', 'settings'];
    const sec = () => { const h = location.hash.slice(1); return sections.includes(h) ? h : 'bookings'; };
    const u = P.user;

    const tripHTML = (b) => {
      const o = P.byId(b.id); const isNight = o.unit === 'per.night';
      const start = dOff(b.day); const end = dOff(b.day + (isNight ? b.n : 0));
      const when = isNight ? `${range(start, end)} · ${b.n} ${nightsW(b.n)}` : `${fmtWd(start)}${b.time ? ', ' + b.time : ''}`;
      const who = isNight ? `${b.guests || 2} ${guestsW(b.guests || 2)}` : o.unit === 'per.trip' ? `${b.n} ${plural(b.n, 'пассажир', 'пассажира', 'пассажиров')}` : `${b.n} ${peopleW(b.n)}`;
      const total = o.unit === 'per.trip' ? o.price : o.price * b.n;
      const docLabel = (o.cat === 'tours' || o.cat === 'events') ? t('acc.act.ticket') : t('acc.act.voucher');
      const st = {
        confirmed: statusChip('ok', t('acc.status.confirmed')), pending: statusChip('wait', t('acc.status.pending')),
        partner: statusChip('mod', t('acc.clicked', { d: fmt(dOff(b.clicked || 0)) })), done: statusChip('done', t('acc.status.done')), cancelled: statusChip('cancel', t('acc.status.cancelled')),
      }[b.status];
      let note = '', actions = '';
      if (b.status === 'confirmed') {
        note = b.freeUntil != null ? t('acc.free.until', { d: fmt(dOff(b.freeUntil)) }) : '';
        actions = `<button class="btn btn--soft btn--sm" type="button" data-doc="${b.no}">${ic('ticket', 'icon--sm')}${docLabel}</button>
          <button class="btn btn--quiet btn--sm" type="button" data-cancel="${b.no}">${t('acc.act.cancel')}</button>`;
      } else if (b.status === 'pending') {
        note = t('acc.pending.note');
        actions = `<a class="btn btn--soft btn--sm" href="${href(o)}">${t('acc.act.offer')}</a>
          <button class="btn btn--quiet btn--sm" type="button" data-cancel="${b.no}">${t('acc.act.cancel')}</button>`;
      } else if (b.status === 'partner') {
        note = t('acc.partner.note');
        actions = `<a class="btn btn--partner-soft btn--sm" href="partner.html?id=${o.id}">${t('acc.act.partner')}${ic('external', 'icon--sm')}</a>`;
      } else if (b.status === 'done') {
        note = b.reviewed ? t('acc.reviewed') : '';
        actions = `${b.reviewed ? '' : `<button class="btn btn--soft btn--sm" type="button" data-stub="review">${ic('star', 'icon--sm')}${t('acc.act.review')}</button>`}
          <a class="btn btn--quiet btn--sm" href="${href(o)}">${t('acc.act.again')}</a>`;
      } else if (b.status === 'cancelled') {
        note = b.byUser ? t('acc.cancel.done') : t('acc.refund', { d: fmt(dOff(b.refundDay)) });
        actions = `<a class="btn btn--quiet btn--sm" href="${href(o)}">${t('acc.act.again')}</a>`;
      }
      return `<article class="trip ${b.status === 'cancelled' ? 'is-cancelled' : ''}" data-trip="${b.no}">
        <a class="trip__media" href="${href(o)}" tabindex="-1" aria-hidden="true">${media(o)}${panoTag(o)}</a>
        <div class="trip__body">
          <div class="trip__top">${badge(o.type)}${st}${b.fresh ? `<span class="trip__new">${t('acc.new')}</span>` : ''}</div>
          <h3 class="trip__title"><a href="${href(o)}">${esc(o.title)}</a></h3>
          <p class="trip__meta"><span>${ic('calendar', 'icon--sm')}${when}</span><span>${ic('users', 'icon--sm')}${who}</span><span>${ic('pin', 'icon--sm')}${esc(o.place)}</span></p>
          ${note ? `<p class="trip__note">${esc(note)}</p>` : ''}
        </div>
        <div class="trip__side">
          <div class="trip__sum">${b.status === 'partner' ? `<span class="trip__no">${t('acc.order')} у партнёра</span><span class="trip__price-note">${t('price.from')} ${rub(o.price)} <small>${t(o.unit)}</small></span>` : `<span class="trip__no">${t('acc.order')} № ${b.no}</span><strong>${rub(total)}</strong>`}</div>
          <div class="trip__actions">${actions}</div>
        </div>
      </article>`;
    };

    function draw() {
      const s = sec();
      const all = myTrips.all();
      const up = all.filter((b) => b.day >= 0 && b.status !== 'cancelled' && b.status !== 'done').sort((a, b) => a.day - b.day);
      const past = all.filter((b) => !up.includes(b)).sort((a, b) => b.day - a.day);
      const favList = favs.get().map(P.byId).filter(Boolean);
      const titles = { bookings: t('acc.nav.bookings'), past: t('acc.nav.bookings'), favorites: t('acc.nav.favorites'), profile: t('acc.nav.profile'), settings: t('acc.nav.settings') };
      document.title = titles[s] + ' — ' + t('acc.title');
      let body = '';
      if (s === 'bookings' || s === 'past') {
        const l = s === 'bookings' ? up : past;
        body = `<div class="acc__head"><h1>${t('acc.nav.bookings')}</h1></div>
          <div class="tabs" role="tablist" aria-label="${t('acc.nav.bookings')}">
            <a role="tab" href="#bookings" aria-selected="${s === 'bookings'}">${t('acc.tab.upcoming')} <span class="tabs__n">${up.length}</span></a>
            <a role="tab" href="#past" aria-selected="${s === 'past'}">${t('acc.tab.past')} <span class="tabs__n">${past.length}</span></a>
          </div>
          <div class="trips" role="tabpanel">${l.length ? l.map(tripHTML).join('') : `<div class="empty" role="status">
            <span class="empty__icon">${ic('ticket')}</span><h2>${t('acc.empty.upcoming.title')}</h2><p>${t('acc.empty.upcoming.text')}</p>
            <a class="btn btn--primary" href="home.html">${t('acc.empty.cta')}</a></div>`}</div>`;
      } else if (s === 'favorites') {
        body = `<div class="acc__head"><h1>${t('acc.nav.favorites')}</h1><p class="muted">${favList.length ? t('acc.fav.sub') : ''}</p></div>
          ${favList.length ? `<div class="offer-grid acc__grid">${favList.map(cardHTML).join('')}</div>` : `<div class="empty" role="status">
            <span class="empty__icon">${ic('heart')}</span><h2>Здесь пока пусто</h2><p>Нажмите на сердечко на любой карточке, и предложение появится здесь.</p>
            <a class="btn btn--primary" href="home.html#popular">Смотреть популярное</a></div>`}`;
      } else if (s === 'profile') {
        body = `<div class="acc__head"><h1>${t('acc.nav.profile')}</h1></div>
          <form class="form acc__form" novalidate data-profile>
            <div class="field"><label for="pn">${t('acc.profile.name')}</label><input id="pn" autocomplete="name" value="${esc(u.name)}"></div>
            <div class="fields-2">
              <div class="field"><label for="pp">${t('acc.profile.phone')}</label><input id="pp" type="tel" inputmode="tel" autocomplete="tel" value="${esc(u.phone)}" aria-describedby="pp-h"><span class="field__hint" id="pp-h">${t('acc.profile.phone.hint')}</span></div>
              <div class="field"><label for="pe">${t('acc.profile.email')}</label><input id="pe" type="email" autocomplete="email" value="${esc(u.email)}" aria-describedby="pe-h"><span class="field__hint" id="pe-h">${t('acc.profile.email.hint')}</span></div>
            </div>
            <div><button class="btn btn--primary" type="submit">${t('acc.profile.save')}</button></div>
          </form>`;
      } else {
        const th = theme.get();
        body = `<div class="acc__head"><h1>${t('acc.nav.settings')}</h1></div>
          <div class="settings">
            <section class="set">
              <h2 class="set__title" id="th-l">${t('acc.settings.theme')}</h2>
              <div class="segmented" role="group" aria-labelledby="th-l">
                ${['system', 'light', 'dark'].map((v) => `<button type="button" data-theme-set="${v}" aria-pressed="${th === v}">${t('acc.settings.theme.' + v)}</button>`).join('')}
              </div>
            </section>
            <section class="set">
              <h2 class="set__title"><label for="lang">${t('acc.settings.lang')}</label></h2>
              <div class="set__row"><select class="select" id="lang"><option>Русский</option></select><span class="field__hint">${t('acc.settings.lang.note')}</span></div>
            </section>
            <section class="set">
              <h2 class="set__title">${t('acc.settings.notify')}</h2>
              <ul class="list-plain switches">
                <li><label class="switch-row"><span><span class="switch-row__t">${t('acc.settings.n.sms')}</span><span class="field__hint">${t('acc.settings.n.sms.hint')}</span></span><input class="switch" type="checkbox" role="switch" checked disabled></label></li>
                <li><label class="switch-row"><span class="switch-row__t">${t('acc.settings.n.remind')}</span><input class="switch" type="checkbox" role="switch" checked></label></li>
                <li><label class="switch-row"><span class="switch-row__t">${t('acc.settings.n.digest')}</span><input class="switch" type="checkbox" role="switch"></label></li>
              </ul>
            </section>
            <section class="set">
              <h2 class="set__title">${t('acc.settings.danger')}</h2>
              <div class="set__row"><button class="btn btn--quiet" type="button" data-stub="logout">${ic('logout', 'icon--sm')}${t('acc.logout')}</button><button class="btn btn--quiet btn--danger" type="button" data-stub="del">${t('acc.settings.delete')}</button></div>
            </section>
          </div>`;
      }
      const navOn = (k) => (k === 'bookings' ? s === 'bookings' || s === 'past' : s === k);
      root.innerHTML = `
        <aside class="side" aria-label="${t('acc.title')}">
          <div class="side__who">
            <span class="avatar avatar--lg" aria-hidden="true">${u.initials}</span>
            <div><div class="side__name">${esc(u.name)}</div><div class="side__sub">${t('acc.demo')}</div></div>
          </div>
          <nav class="side__nav">
            ${sideLink('#bookings', 'ticket', t('acc.nav.bookings'), up.length, navOn('bookings'))}
            ${sideLink('#favorites', 'heart', t('acc.nav.favorites'), favList.length || '', navOn('favorites'))}
            ${sideLink('#profile', 'user', t('acc.nav.profile'), null, navOn('profile'))}
            ${sideLink('#settings', 'gear', t('acc.nav.settings'), null, navOn('settings'))}
          </nav>
        </aside>
        <section class="acc__main">${body}</section>`;
      onFavChange = s === 'favorites' ? draw : null;
    }

    // Диалоги: билет/ваучер и отмена
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="modal" data-doc-dlg aria-labelledby="doc-t"></dialog>
      <dialog class="modal" data-cancel-dlg aria-labelledby="cn-t"></dialog>`);
    const docDlg = $('[data-doc-dlg]'), cDlg = $('[data-cancel-dlg]');
    const find = (no) => myTrips.all().find((b) => b.no === no);

    document.addEventListener('click', (e) => {
      const d = e.target.closest('[data-doc]');
      if (d) {
        const b = find(d.dataset.doc); const o = P.byId(b.id);
        const isTicket = o.cat === 'tours' || o.cat === 'events';
        docDlg.innerHTML = `<div class="modal__body voucher">
            <div class="voucher__head"><span class="voucher__kind">${isTicket ? t('acc.act.ticket') : t('acc.act.voucher')}</span><span class="trip__no">№ ${b.no}</span></div>
            <h2 id="doc-t">${esc(o.title)}</h2>
            <div class="voucher__code">${fakeQR(b.no)}<p>${t('acc.voucher.show')}</p></div>
            <dl class="voucher__dl">
              <dt>${o.unit === 'per.night' ? 'Заезд' : 'Когда'}</dt><dd>${fmtWd(dOff(b.day))}${b.time ? ', ' + b.time : ''}</dd>
              <dt>${o.cat === 'tours' ? 'Встреча' : 'Адрес'}</dt><dd>${esc(o.meet || o.place)}</dd>
              <dt>${o.cat === 'tours' ? 'Гид' : 'Поставщик'}</dt><dd>${esc(o.guide || '')}</dd>
            </dl>
          </div>
          <div class="modal__actions modal__actions--row">
            <button class="btn btn--soft btn--lg" type="button" data-stub="pdf">${ic('download')}${t('acc.voucher.pdf')}</button>
            <button class="btn btn--ghost btn--lg" type="button" data-dlg-close autofocus>${t('acc.voucher.close')}</button>
          </div>`;
        docDlg.showModal(); return;
      }
      const c = e.target.closest('[data-cancel]');
      if (c) {
        const b = find(c.dataset.cancel); const o = P.byId(b.id);
        const total = o.unit === 'per.trip' ? o.price : o.price * b.n;
        cDlg.innerHTML = `<div class="modal__body">
            <span class="modal__icon modal__icon--danger">${ic('x', 'icon--lg')}</span>
            <h2 id="cn-t">${t('acc.cancel.title')}</h2>
            <p><strong>${esc(o.title)}</strong>, ${fmtWd(dOff(b.day))}.</p>
            <p>${b.status === 'pending' ? t('acc.cancel.pending') : t('acc.cancel.free', { sum: rub(total) })}</p>
            <p class="field__hint">${t('acc.cancel.terms')}</p>
          </div>
          <div class="modal__actions">
            <button class="btn btn--danger-solid btn--lg btn--block" type="button" data-cancel-yes="${b.no}">${t('acc.cancel.confirm')}</button>
            <button class="btn btn--ghost btn--lg btn--block" type="button" data-dlg-close autofocus>${t('acc.cancel.keep')}</button>
          </div>`;
        cDlg.showModal(); return;
      }
      const y = e.target.closest('[data-cancel-yes]');
      if (y) { myTrips.cancel(y.dataset.cancelYes); cDlg.close(); draw(); toast(t('acc.cancel.done')); return; }
      if (e.target.closest('[data-dlg-close]')) { e.target.closest('dialog').close(); return; }
      if (e.target === docDlg || e.target === cDlg) e.target.close();
      const th = e.target.closest('[data-theme-set]');
      if (th) { theme.set(th.dataset.themeSet); $$('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', b === th)); }
    });
    document.addEventListener('submit', (e) => { if (e.target.matches('[data-profile]')) { e.preventDefault(); toast(t('acc.profile.saved')); } });
    addEventListener('hashchange', () => { draw(); root.querySelector('h1')?.focus?.(); scrollTo({ top: 0 }); });
    draw();
  }

  /* =========================================================
     Кабинет поставщика
     ========================================================= */
  function workChrome(active) {
    const S = P.supplier;
    const h = $('[data-work-header]');
    if (h) h.outerHTML = `
      <header class="work-header">
        <a class="logo" href="home.html" title="Логотип-заглушка: у продукта пока нет названия">
          <span class="logo__mark">${ic('compass')}</span><span class="logo__name">${t('app.name')}</span>
        </a>
        <span class="work-header__label">${t('sup.title')}</span>
        <div class="work-header__right">
          <a class="nav-link" href="home.html">${ic('back', 'icon--sm')}${t('sup.toSite')}</a>
          <span class="work-header__who"><span class="avatar" aria-hidden="true">${S.initials}</span><span>${esc(S.name)}</span></span>
        </div>
      </header>`;
  }

  function renderSupplier() {
    const S = P.supplier;
    workChrome();
    const root = $('[data-sup]'), side = $('[data-sup-side]');
    const secs = ['dashboard', 'offers', 'bookings', 'calendar', 'payouts', 'reviews'];
    const lateInMonth = (() => { const d = today(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() < 10; })();
    const st = { bTab: 'waiting', oTab: 'all', calOffer: 's5', calMonth: lateInMonth ? 1 : 0, closed: JSON.parse(JSON.stringify(S.closed)) };
    const sec = () => { const h = location.hash.slice(1); return secs.includes(h) ? h : 'dashboard'; };
    const offerOf = (id) => P.byId(id) || S.offers.find((x) => x.id === id);
    const sum = (b) => P.byId(b.offer).price * b.n;
    const stayRange = (b) => `${range(dOff(b.day), dOff(b.day + b.n))}`;
    const waiting = () => S.bookings.filter((b) => b.state === 'waiting');
    const thumb = (o, w = 'thumb') => o && o.img ? `<span class="${w}"><img src="${P.img[o.img]}" alt="" loading="eager" style="object-position:${o.pos || 'center'}"></span>` : `<span class="${w} ${w}--empty">${ic('image', 'icon--sm')}</span>`;

    const drawSide = () => {
      const s = sec();
      const newRev = S.reviews.filter((r) => !r.reply).length;
      side.innerHTML = `
        <div class="side__who">
          <span class="avatar avatar--lg" aria-hidden="true">${S.initials}</span>
          <div><div class="side__name">${esc(S.name)}</div><div class="side__sub">${t('sup.kind')} · <span class="side__ok">${ic('shield', 'icon--sm')}${t('sup.verified')}</span></div></div>
        </div>
        <nav class="side__nav" aria-label="${t('sup.title')}">
          ${sideLink('#dashboard', 'grid', t('sup.nav.dashboard'), null, s === 'dashboard')}
          ${sideLink('#offers', 'list', t('sup.nav.offers'), S.offers.length, s === 'offers')}
          ${sideLink('#bookings', 'ticket', t('sup.nav.bookings'), waiting().length ? `<span class="side__dot">${waiting().length}</span>` : '', s === 'bookings')}
          ${sideLink('#calendar', 'calendar', t('sup.nav.calendar'), null, s === 'calendar')}
          ${sideLink('#payouts', 'wallet', t('sup.nav.payouts'), null, s === 'payouts')}
          ${sideLink('#reviews', 'star', t('sup.nav.reviews'), newRev ? `<span class="side__dot">${newRev}</span>` : '', s === 'reviews')}
        </nav>
        <a class="side__link side__link--quiet" href="#" data-stub="help">${ic('info')}<span>${t('sup.nav.help')}</span></a>`;
    };

    const head = (title, sub, action = true) => `<div class="work__head"><div><h1 tabindex="-1">${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>
      ${action ? `<a class="btn btn--primary" href="supplier-new.html">${ic('plus')}${t('sup.add')}</a>` : ''}</div>`;

    const queueRow = (b) => {
      const o = P.byId(b.offer);
      return `<li class="qrow" data-q="${b.no}">
        ${thumb(o)}
        <div class="qrow__main">
          <div class="qrow__title">${esc(b.guest)} <span class="muted">· ${b.guests} ${guestsW(b.guests)}</span></div>
          <div class="qrow__meta">${esc(o.title)} · ${stayRange(b)}, ${b.n} ${nightsW(b.n)}</div>
        </div>
        <div class="qrow__sum"><strong>${rub(sum(b))}</strong><span class="muted">${t('sup.col.order')} ${b.no} · ${esc(b.created)}</span></div>
        <div class="qrow__act">
          <button class="btn btn--ink btn--sm" type="button" data-accept="${b.no}">${ic('check', 'icon--sm')}${t('sup.accept')}</button>
          <button class="btn btn--ghost btn--sm" type="button" data-decline="${b.no}">${t('sup.decline')}</button>
        </div>
      </li>`;
    };

    // занятость по дням: s5 / s4 → массив состояний для смещений 0..days-1
    const dayState = (offerId, off) => {
      const b = S.bookings.find((x) => x.offer === offerId && (x.state === 'upcoming' || x.state === 'waiting') && off >= x.day && off < x.day + x.n);
      if (b) return { k: b.state === 'waiting' ? 'pending' : 'busy', b };
      if ((st.closed[offerId] || []).includes(off)) return { k: 'closed' };
      return { k: 'free' };
    };

    const loadGrid = () => {
      const days = Array.from({ length: 14 }, (_, i) => i);
      const offers = ['s5', 's4'].map(P.byId);
      return `<div class="load" role="table" aria-label="${t('sup.dash.load')}">
        <div class="load__row load__row--head" role="row">${days.map((i) => { const d = dOff(i); return `<span role="columnheader" class="load__day ${[0, 6].includes(d.getDay()) ? 'is-weekend' : ''}"><span>${d.toLocaleDateString('ru-RU', { weekday: 'short' })}</span><strong>${d.getDate()}</strong></span>`; }).join('')}</div>
        ${offers.map((o) => `<div class="load__name">${esc(o.title)}</div><div class="load__row" role="row" aria-label="${esc(o.title)}">${days.map((i) => { const s = dayState(o.id, i); const lab = { busy: t('sup.legend.busy') + (s.b ? ': ' + s.b.guest : ''), pending: t('sup.legend.pending'), closed: t('sup.legend.closed'), free: t('sup.legend.free') }[s.k]; return `<span role="cell" class="load__cell load__cell--${s.k}" title="${esc(fmt(dOff(i)) + ' — ' + lab)}"><span class="visually-hidden">${esc(lab)}</span></span>`; }).join('')}</div>`).join('')}
      </div>
      <div class="legend">${['busy', 'pending', 'closed', 'free'].map((k) => `<span><i class="load__cell load__cell--${k}"></i>${t('sup.legend.' + k)}</span>`).join('')}</div>`;
    };

    const bookingsTable = (list, withActions) => `<div class="table-wrap"><table class="table">
      <thead><tr><th>${t('sup.col.order')}</th><th>${t('sup.col.guest')}</th><th>${t('sup.col.offer')}</th><th>${t('sup.col.dates')}</th><th class="num">${t('sup.col.sum')}</th><th>${t('sup.col.status')}</th>${withActions ? '<th><span class="visually-hidden">Действия</span></th>' : ''}</tr></thead>
      <tbody>${list.map((b) => { const o = P.byId(b.offer); const sc = { waiting: statusChip('wait', t('sup.legend.pending')), upcoming: statusChip('ok', t('acc.status.confirmed')), done: statusChip('done', t('acc.status.done')), cancelled: statusChip('cancel', b.why || t('acc.status.cancelled')) }[b.state];
        return `<tr><td class="mono">${b.no}</td><td><strong>${esc(b.guest)}</strong><div class="muted">${b.guests} ${guestsW(b.guests)}</div></td><td>${esc(o.title)}</td><td>${stayRange(b)}<div class="muted">${b.n} ${nightsW(b.n)}</div></td><td class="num">${rub(sum(b))}</td><td>${sc}</td>
        ${withActions ? `<td class="table__act">${b.state === 'waiting' ? `<button class="btn btn--ink btn--sm" type="button" data-accept="${b.no}">${t('sup.accept')}</button><button class="btn btn--ghost btn--sm" type="button" data-decline="${b.no}">${t('sup.decline')}</button>` : ''}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;

    const reviewHTML = (r, full) => { const o = P.byId(r.offer); return `<article class="review" data-rev="${r.who}">
      <div class="review__top"><span class="avatar" aria-hidden="true">${r.who.split(' ').map((w) => w[0]).join('')}</span><div><strong>${esc(r.who)}</strong><div class="muted">${esc(o.title)} · ${fmt(dOff(r.day))}</div></div>${stars(r.stars)}</div>
      <p class="review__text">${esc(r.text)}</p>
      ${r.reply ? `<div class="review__reply"><span class="review__reply-k">${t('sup.rev.yours')}</span>${esc(r.reply)}</div>` : full ? `<div class="review__form" data-rev-form hidden><label class="visually-hidden" for="rv-${r.day}">${t('sup.rev.yours')}</label><textarea class="textarea" id="rv-${r.day}" rows="3" placeholder="${t('sup.rev.placeholder')}"></textarea><button class="btn btn--ink btn--sm" type="button" data-rev-send="${r.who}">${t('sup.rev.send')}</button></div><button class="btn btn--quiet btn--sm" type="button" data-rev-open>${ic('bubble', 'icon--sm')}${t('sup.rev.reply')}</button>` : `<span class="status status--wait">${ic('bubble', 'icon--sm')}${t('sup.rev.new')}</span>`}
    </article>`; };

    function draw() {
      const s = sec(); drawSide();
      const titles = { dashboard: t('sup.nav.dashboard'), offers: t('sup.nav.offers'), bookings: t('sup.nav.bookings'), calendar: t('sup.cal.title'), payouts: t('sup.nav.payouts'), reviews: t('sup.nav.reviews') };
      document.title = titles[s] + ' — ' + t('sup.title');
      let html = '';
      if (s === 'dashboard') {
        const w = waiting();
        const up = S.bookings.filter((b) => b.state === 'upcoming').sort((a, b) => a.day - b.day);
        html = `${head(t('sup.nav.dashboard'), t('sup.kpi.period'))}
          <div class="kpis">
            <div class="kpi"><span class="kpi__k">${t('sup.kpi.bookings')}</span><strong class="kpi__v">${S.kpi.bookings}</strong><span class="kpi__n">${S.kpi.bookingsNote}</span></div>
            <div class="kpi"><span class="kpi__k">${t('sup.kpi.revenue')}</span><strong class="kpi__v">${rub(S.kpi.revenue)}</strong><span class="kpi__n">до вычета комиссии</span></div>
            <div class="kpi"><span class="kpi__k">${t('sup.kpi.payout')} <span class="tag-example">${t('sup.pay.example')}</span></span><strong class="kpi__v">${rub(S.kpi.payout)}</strong><span class="kpi__n">после комиссии, выплата ${fmt(dOff(S.payouts[0].day))}</span></div>
            <div class="kpi"><span class="kpi__k">${t('sup.kpi.rating')}</span><strong class="kpi__v">${S.rating} ${stars(5)}</strong><span class="kpi__n">${S.reviewsCount} ${plural(S.reviewsCount, 'отзыв', 'отзыва', 'отзывов')}</span></div>
          </div>
          <section class="panel-w" aria-labelledby="q-t">
            <div class="panel-w__head"><div><h2 id="q-t">${t('sup.dash.waiting')} <span class="count-pill">${w.length}</span></h2><p class="muted">${t('sup.dash.waiting.sub')}</p></div><a class="link-more" href="#bookings">${t('sup.dash.allBookings')}${ic('chevron', 'icon--sm')}</a></div>
            ${w.length ? `<ul class="list-plain queue">${w.map(queueRow).join('')}</ul>` : `<p class="muted queue__empty">${ic('checkCircle')}${t('sup.dash.noWaiting')}</p>`}
          </section>
          <div class="work__cols">
            <section class="panel-w" aria-labelledby="l-t"><div class="panel-w__head"><h2 id="l-t">${t('sup.dash.load')}</h2><a class="link-more" href="#calendar">${t('sup.nav.calendar')}${ic('chevron', 'icon--sm')}</a></div>${loadGrid()}</section>
            <section class="panel-w" aria-labelledby="r-t"><div class="panel-w__head"><h2 id="r-t">${t('sup.dash.reviews')}</h2><a class="link-more" href="#reviews">${t('sup.dash.allReviews')}${ic('chevron', 'icon--sm')}</a></div>
              <div class="reviews reviews--compact">${S.reviews.filter((r) => !r.reply).slice(0, 2).map((r) => reviewHTML(r, false)).join('')}</div></section>
          </div>
          <section class="panel-w" aria-labelledby="u-t"><div class="panel-w__head"><h2 id="u-t">${t('sup.dash.upcoming')}</h2></div>${bookingsTable(up, false)}</section>`;
      } else if (s === 'offers') {
        const counts = { all: S.offers.length }; S.offers.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
        const l = S.offers.filter((o) => st.oTab === 'all' || o.status === st.oTab);
        const stc = { published: statusChip('ok', t('sup.st.published')), moderation: statusChip('mod', t('sup.st.moderation')), fix: statusChip('fix', t('sup.st.fix')), draft: statusChip('draft', t('sup.st.draft')) };
        html = `${head(t('sup.nav.offers'), '')}
          <div class="chips" role="group" aria-label="Статус">${['all', 'published', 'moderation', 'fix', 'draft'].map((k) => `<button class="chip" type="button" data-otab="${k}" aria-pressed="${st.oTab === k}">${k === 'all' ? t('sup.offers.all') : t('sup.st.' + k)} <span class="chip__n">${counts[k] || 0}</span></button>`).join('')}</div>
          <div class="table-wrap"><table class="table table--offers">
            <thead><tr><th>${t('sup.col.offer')}</th><th class="num">${t('sup.col.price')}</th><th>${t('sup.col.pano')}</th><th>${t('sup.col.status')}</th><th class="num">${t('sup.col.views')}</th><th><span class="visually-hidden">Действия</span></th></tr></thead>
            <tbody>${l.map((x) => { const o = offerOf(x.id); const real = P.byId(x.id); const pc = real ? (panosOf(x.id) || []).length : x.panoCount;
              return `<tr>
                <td><div class="cell-offer">${thumb(real || x)}<div><strong>${esc(o.title)}</strong><div class="muted">${esc(o.place)}</div>${x.reason ? `<div class="cell-reason">${ic('info', 'icon--sm')}${esc(x.reason)}</div>` : ''}${x.progress ? `<div class="muted">${esc(x.progress)}</div>` : ''}</div></div></td>
                <td class="num">${o.price ? rub(o.price) : '—'}</td>
                <td>${pc ? `<span class="pano-yes">${ic('pano', 'icon--sm')}${roomsLabel(pc)}</span>` : `<a class="link-quiet" href="supplier-new.html#step-4">${ic('plus', 'icon--sm')}${t('sup.pano.add')}</a>`}</td>
                <td>${stc[x.status]}</td>
                <td class="num">${x.views ? x.views.toLocaleString('ru-RU') : '—'}</td>
                <td class="table__act">${x.status === 'fix' ? `<a class="btn btn--ink btn--sm" href="supplier-new.html#step-3">${t('sup.fix')}</a>` : x.status === 'draft' ? `<a class="btn btn--ink btn--sm" href="supplier-new.html#step-4">${t('sup.continue')}</a>` : `<a class="btn btn--ghost btn--sm" href="#" data-stub="edit">${ic('edit', 'icon--sm')}${t('sup.edit')}</a>`}
                  ${real ? `<a class="icon-btn icon-btn--sm" href="${href(real)}" aria-label="Как видят гости: ${esc(real.title)}" title="Как видят гости">${ic('eye', 'icon--sm')}</a>` : ''}</td>
              </tr>`; }).join('')}</tbody></table></div>`;
      } else if (s === 'bookings') {
        const tabs = ['waiting', 'upcoming', 'done', 'cancelled'];
        const l = S.bookings.filter((b) => b.state === st.bTab).sort((a, b) => (st.bTab === 'done' || st.bTab === 'cancelled' ? b.day - a.day : a.day - b.day));
        html = `${head(t('sup.nav.bookings'), '', false)}
          <div class="tabs" role="tablist">${tabs.map((k) => `<button role="tab" type="button" data-btab="${k}" aria-selected="${st.bTab === k}">${t('sup.b.' + k)} <span class="tabs__n">${S.bookings.filter((b) => b.state === k).length}</span></button>`).join('')}</div>
          ${l.length ? bookingsTable(l, true) : `<p class="muted queue__empty">${t('sup.b.empty')}</p>`}`;
      } else if (s === 'calendar') {
        const base = today(); const m = new Date(base.getFullYear(), base.getMonth() + st.calMonth, 1, 12);
        const first = (m.getDay() + 6) % 7; const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
        const o = P.byId(st.calOffer);
        const cells = [];
        for (let i = 0; i < first; i++) cells.push('<span class="cal__cell cal__cell--pad" aria-hidden="true"></span>');
        for (let d = 1; d <= dim; d++) {
          const date = new Date(m.getFullYear(), m.getMonth(), d, 12); const off = Math.round((date - base) / DAY);
          if (off < 0) { cells.push(`<span class="cal__cell cal__cell--past"><span class="cal__d">${d}</span></span>`); continue; }
          const s2 = dayState(st.calOffer, off);
          const label = { busy: s2.b ? s2.b.guest : '', pending: t('sup.legend.pending'), closed: t('sup.legend.closed'), free: rub(o.price) }[s2.k];
          const start = s2.b && s2.b.day === off;
          const inner = `<span class="cal__d">${d}${off === 0 ? ' <span class="cal__today">сегодня</span>' : ''}</span><span class="cal__v">${s2.k === 'busy' || s2.k === 'pending' ? (start ? esc(label) : '') : esc(label)}</span>`;
          cells.push(s2.k === 'free' || s2.k === 'closed'
            ? `<button class="cal__cell cal__cell--${s2.k}" type="button" data-day-toggle="${off}" aria-pressed="${s2.k === 'closed'}" aria-label="${fmt(date)}: ${s2.k === 'closed' ? t('sup.legend.closed') : t('sup.legend.free') + ', ' + rub(o.price)}">${inner}</button>`
            : `<span class="cal__cell cal__cell--${s2.k} ${start ? 'is-start' : ''}" title="${esc(fmt(date) + ': ' + (s2.k === 'busy' ? t('sup.legend.busy') + ', ' + s2.b.guest : t('sup.legend.pending')))}">${inner}</span>`);
        }
        html = `${head(t('sup.cal.title'), t('sup.cal.hint'), false)}
          <div class="cal-bar">
            <div class="segmented" role="group" aria-label="Предложение">${['s5', 's4'].map((id) => `<button type="button" data-cal-offer="${id}" aria-pressed="${st.calOffer === id}">${esc(P.byId(id).title)}</button>`).join('')}</div>
            <div class="cal-bar__month"><button class="icon-btn" type="button" data-cal-m="-1" aria-label="${t('sup.cal.prev')}" ${st.calMonth <= 0 ? 'disabled' : ''}>${ic('chevronL')}</button><strong aria-live="polite">${m.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</strong><button class="icon-btn" type="button" data-cal-m="1" aria-label="${t('sup.cal.next')}" ${st.calMonth >= 2 ? 'disabled' : ''}>${ic('chevron')}</button></div>
          </div>
          <div class="work__cols work__cols--cal">
            <div>
              <div class="cal">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((w) => `<span class="cal__wd">${w}</span>`).join('')}${cells.join('')}</div>
              <div class="legend">${['busy', 'pending', 'closed', 'free'].map((k) => `<span><i class="load__cell load__cell--${k}"></i>${t('sup.legend.' + k)}</span>`).join('')}</div>
            </div>
            <aside class="panel-w rules"><h2>${t('sup.cal.rules')}</h2>
              <dl class="dl">
                <dt>${t('sup.cal.minNights')}</dt><dd>2</dd>
                <dt>${t('sup.cal.checkin')}</dt><dd>с 14:00</dd>
                <dt>${t('sup.cal.checkout')}</dt><dd>до 12:00</dd>
                <dt>${t('sup.cal.confirm')}</dt><dd>${t('sup.cal.confirm.manual')}</dd>
              </dl>
              <a class="btn btn--ghost btn--sm" href="#" data-stub="edit">${ic('edit', 'icon--sm')}${t('sup.edit')}</a>
            </aside>
          </div>`;
      } else if (s === 'payouts') {
        const nx = S.payouts[0];
        const pst = { paid: statusChip('ok', t('sup.pay.st.paid')), processing: statusChip('mod', t('sup.pay.st.processing')), scheduled: statusChip('wait', t('sup.pay.st.scheduled')) };
        html = `${head(t('sup.nav.payouts'), '', false)}
          <div class="note">${ic('info')}<span>${t('sup.pay.note')}</span></div>
          <div class="work__cols work__cols--pay">
            <section class="panel-w payout" aria-labelledby="px-t">
              <div class="panel-w__head"><h2 id="px-t">${t('sup.pay.next')} · ${fmt(dOff(nx.day))}</h2>${pst[nx.status]}</div>
              <dl class="payout__dl">
                <dt>${t('sup.pay.turnover')}</dt><dd>${rub(nx.turnover)}</dd>
                <dt>${t('sup.pay.fee')} <span class="tag-example">${t('sup.pay.example')}</span></dt><dd>− ${rub(nx.fee)}</dd>
                <dt class="payout__total">${t('sup.pay.net')}</dt><dd class="payout__total">${rub(nx.net)}</dd>
              </dl>
              <p class="muted">${nx.count} ${plural(nx.count, 'бронь', 'брони', 'броней')} · ${esc(nx.period.toLowerCase())}</p>
            </section>
            <section class="panel-w" aria-labelledby="pa-t">
              <h2 id="pa-t">${t('sup.pay.account')}</h2>
              <p class="payout__acc">${ic('wallet')}${esc(S.account)}</p>
              <a class="btn btn--ghost btn--sm" href="#" data-stub="account">${t('sup.pay.change')}</a>
            </section>
          </div>
          <section class="panel-w" aria-labelledby="ph-t"><div class="panel-w__head"><h2 id="ph-t">${t('sup.pay.history')}</h2></div>
            <div class="table-wrap"><table class="table"><thead><tr><th>${t('sup.pay.col.period')}</th><th class="num">${t('sup.pay.col.count')}</th><th class="num">${t('sup.pay.turnover')}</th><th class="num">${t('sup.pay.fee')}</th><th class="num">${t('sup.pay.net')}</th><th>${t('sup.pay.col.date')}</th><th>${t('sup.pay.col.status')}</th></tr></thead>
            <tbody>${S.payouts.map((p) => `<tr><td>${esc(p.period)}</td><td class="num">${p.count}</td><td class="num">${rub(p.turnover)}</td><td class="num">− ${rub(p.fee)}</td><td class="num"><strong>${rub(p.net)}</strong></td><td>${fmt(dOff(p.day))}</td><td>${pst[p.status]}</td></tr>`).join('')}</tbody></table></div>
            <p class="field__hint table-foot">Комиссия платформы показана как пример: её размер ещё не решён.</p>
          </section>`;
      } else if (s === 'reviews') {
        html = `${head(t('sup.nav.reviews'), '', false)}
          <div class="work__cols work__cols--rev">
            <aside class="panel-w rating">
              <div class="rating__big">${S.rating}</div>${stars(5)}<p class="muted">${S.reviewsCount} ${plural(S.reviewsCount, 'отзыв', 'отзыва', 'отзывов')}</p>
              <ul class="list-plain rating__split">${S.ratingSplit.map(([k, n]) => `<li><span>${k} ${ic('star', 'icon--sm')}</span><span class="rating__bar" aria-hidden="true"><i style="width:${Math.round(n / S.reviewsCount * 100)}%"></i></span><span class="muted">${n} ${plural(n, 'отзыв', 'отзыва', 'отзывов')}</span></li>`).join('')}</ul>
            </aside>
            <div class="reviews">${S.reviews.map((r) => reviewHTML(r, true)).join('')}</div>
          </div>`;
      }
      root.innerHTML = html;
    }

    // Диалог отклонения
    document.body.insertAdjacentHTML('beforeend', `<dialog class="modal" data-decline-dlg aria-labelledby="dc-t"></dialog>`);
    const dDlg = $('[data-decline-dlg]');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-accept]');
      if (a) { const b = S.bookings.find((x) => x.no === a.dataset.accept); b.state = 'upcoming'; draw(); toast(t('sup.accepted')); return; }
      const d = e.target.closest('[data-decline]');
      if (d) {
        const b = S.bookings.find((x) => x.no === d.dataset.decline); const o = P.byId(b.offer);
        dDlg.innerHTML = `<form method="dialog" class="modal__body" data-decline-form>
            <h2 id="dc-t">${t('sup.decline.title')}</h2>
            <p>${esc(b.guest)}, ${esc(o.title)}, ${stayRange(b)}.</p>
            <fieldset class="radios"><legend>${t('sup.decline.reason')}</legend>
              ${['r1', 'r2', 'r3'].map((r, i) => `<label class="radio"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}><span>${t('sup.decline.' + r)}</span></label>`).join('')}
            </fieldset>
            <div class="field"><label for="dc-c">${t('sup.decline.comment')}</label><textarea class="textarea" id="dc-c" rows="2"></textarea></div>
          </form>
          <div class="modal__actions">
            <button class="btn btn--danger-solid btn--lg btn--block" type="button" data-decline-yes="${b.no}">${t('sup.decline.confirm')}</button>
            <button class="btn btn--ghost btn--lg btn--block" type="button" data-dlg-close autofocus>${t('sup.decline.cancel')}</button>
          </div>`;
        dDlg.showModal(); return;
      }
      const y = e.target.closest('[data-decline-yes]');
      if (y) { S.bookings.find((x) => x.no === y.dataset.declineYes).state = 'cancelled'; S.bookings.find((x) => x.no === y.dataset.declineYes).why = 'Отклонена вами'; dDlg.close(); draw(); toast(t('sup.declined')); return; }
      if (e.target.closest('[data-dlg-close]')) { dDlg.close(); return; }
      if (e.target === dDlg) dDlg.close();
      const bt = e.target.closest('[data-btab]'); if (bt) { st.bTab = bt.dataset.btab; draw(); return; }
      const ot = e.target.closest('[data-otab]'); if (ot) { st.oTab = ot.dataset.otab; draw(); return; }
      const co = e.target.closest('[data-cal-offer]'); if (co) { st.calOffer = co.dataset.calOffer; draw(); return; }
      const cm = e.target.closest('[data-cal-m]'); if (cm && !cm.disabled) { st.calMonth = Math.max(0, Math.min(2, st.calMonth + +cm.dataset.calM)); draw(); return; }
      const dt = e.target.closest('[data-day-toggle]');
      if (dt) {
        const off = +dt.dataset.dayToggle; const l = st.closed[st.calOffer] = st.closed[st.calOffer] || [];
        const i = l.indexOf(off); if (i >= 0) l.splice(i, 1); else l.push(off);
        draw(); toast(i >= 0 ? t('sup.cal.opened') : t('sup.cal.closed'));
        const again = $(`[data-day-toggle="${off}"]`); if (again) again.focus();
        return;
      }
      const ro = e.target.closest('[data-rev-open]');
      if (ro) { const f = $('[data-rev-form]', ro.closest('.review')); f.hidden = false; ro.hidden = true; $('textarea', f).focus(); return; }
      const rs = e.target.closest('[data-rev-send]');
      if (rs) { const r = S.reviews.find((x) => x.who === rs.dataset.revSend); const v = $('textarea', rs.closest('.review')).value.trim(); r.reply = v || 'Спасибо за отзыв!'; draw(); toast(t('sup.rev.sent')); }
    });
    addEventListener('hashchange', () => { draw(); scrollTo({ top: 0 }); const h = $('h1', root); if (h) h.focus({ preventScroll: true }); });
    draw();
  }

  /* =========================================================
     Мастер добавления предложения
     ========================================================= */
  function renderWizard() {
    workChrome();
    const W = P.wizard, D = W.draft, n = W.steps.length;
    const root = $('[data-wiz]');
    const st = { cat: 'stay', type: 'Квартира', title: D.title, price: D.price, cancel: 'mid', confirm: 'manual', agree: false, closed: [3, 4, 10] };
    const cur = () => { if (location.hash === '#done') return 'done'; const m = location.hash.match(/step-(\d)/); return m ? Math.min(n, Math.max(1, +m[1])) : 1; };

    const preview = () => `<aside class="wiz__preview" aria-label="Как увидят гости">
      <p class="wiz__preview-k">${ic('eye', 'icon--sm')}Так увидят гости</p>
      <article class="card card--static">
        <div class="card__media"><img src="${P.img[D.photos[0]]}" alt="" loading="eager">${D.panos.length ? `<span class="media-tag">${ic('pano', 'icon--sm')}360°</span>` : ''}</div>
        <div class="card__body"><div>${badge('own')}</div><h3 class="card__title">${esc(st.title || 'Без названия')}</h3>
          <p class="card__meta"><span>${ic('pin')}Калининград</span></p>
          <div class="card__foot"><span class="price">${st.price ? rub(+st.price) : '—'} <small>${t('per.night')}</small></span></div></div>
      </article>
      <p class="field__hint">${t('wiz.draft')}</p>
    </aside>`;

    const steps = (c) => `<ol class="steps" aria-label="Шаги">${W.steps.map((s, i) => { const k = i + 1; const state = c === 'done' || k < c ? 'done' : k === c ? 'current' : 'todo';
      return `<li class="steps__item steps__item--${state}"><a href="#step-${k}" ${state === 'current' ? 'aria-current="step"' : ''}><span class="steps__mark">${state === 'done' ? ic('check', 'icon--sm') : k}</span><span>${s.name}${s.optional ? `<span class="steps__opt">${t('wiz.optional')}</span>` : ''}</span></a></li>`; }).join('')}</ol>`;

    const amenity = ([name, on], i) => `<label class="check-chip"><input type="checkbox" ${on ? 'checked' : ''}><span>${ic('check', 'icon--sm')}${name}</span></label>`;

    const stepBody = (c) => {
      switch (c) {
        case 1: return `<h2>Что вы предлагаете?</h2><p class="muted">Категория определяет, какие поля будут дальше. Её можно поменять до отправки.</p>
          <div class="pick-grid" role="radiogroup" aria-label="Категория">${W.cats.map((x) => `<label class="pick"><input type="radio" name="cat" value="${x.id}" ${st.cat === x.id ? 'checked' : ''}><span class="pick__icon">${ic(x.icon, 'icon--lg')}</span><span class="pick__name">${x.name}</span><span class="pick__text">${x.text}</span></label>`).join('')}</div>
          <fieldset class="fieldset"><legend>Тип жилья</legend><div class="chips">${W.stayTypes.map((x) => `<label class="check-chip check-chip--radio"><input type="radio" name="stype" ${x === st.type ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`;
        case 2: return `<h2>Описание</h2><p class="muted">Пишите так, как рассказали бы другу: что рядом, сколько спальных мест, что важно знать до заезда.</p>
          <div class="field"><label for="w-t">Название</label><input id="w-t" data-w-title maxlength="80" value="${esc(st.title)}" aria-describedby="w-t-h"><span class="field__hint" id="w-t-h"><span data-count-t>${st.title.length}</span> из 80. Без слов «лучший» и «уникальный»</span></div>
          <div class="fields-2">
            <div class="field"><label for="w-p">Место</label><select class="select select--field" id="w-p">${P.places.map((p) => `<option ${p.id === 'kaliningrad' ? 'selected' : ''}>${p.name}</option>`).join('')}</select></div>
            <div class="field"><label for="w-a">Адрес</label><input id="w-a" value="${esc(D.address)}" aria-describedby="w-a-h"><span class="field__hint" id="w-a-h">Точный адрес гость увидит после брони</span></div>
          </div>
          <div class="field"><label for="w-d">Описание</label><textarea class="textarea" id="w-d" rows="5" maxlength="2000">${esc(D.text)}</textarea></div>
          <fieldset class="fieldset"><legend>Удобства</legend><div class="chips">${W.amenities.map(amenity).join('')}</div></fieldset>
          <div class="fields-3">
            <div class="field"><label for="w-g">Гостей</label><input id="w-g" type="number" inputmode="numeric" value="4" min="1"></div>
            <div class="field"><label for="w-r">Комнат</label><input id="w-r" type="number" inputmode="numeric" value="2" min="1"></div>
            <div class="field"><label for="w-b">Спальных мест</label><input id="w-b" type="number" inputmode="numeric" value="3" min="1"></div>
          </div>`;
        case 3: return `<h2>Фото</h2><p class="muted">Первое фото станет обложкой. Перетащите, чтобы поменять порядок.</p>
          <div class="drop" tabindex="0" role="button" aria-label="Добавить фото">${ic('upload', 'icon--lg')}<strong>Перетащите фото сюда или выберите файлы</strong><span class="field__hint">JPG или PNG, горизонтальные, от 1600 px по длинной стороне. Минимум 5 фото.</span></div>
          <ul class="list-plain photos">${D.photos.map((p, i) => `<li class="photo"><img src="${P.img[p]}" alt="Фото ${i + 1}" loading="eager">${i === 0 ? '<span class="photo__cover">Обложка</span>' : ''}<button class="photo__del" type="button" aria-label="Удалить фото ${i + 1}">${ic('trash', 'icon--sm')}</button></li>`).join('')}
            <li class="photo photo--loading" aria-label="Загружается"><span class="photo__bar"><i style="width:64%"></i></span><span class="field__hint">IMG_2041.jpg · 64%</span></li>
            <li class="photo photo--error"><span>${ic('info')}</span><span><strong>IMG_2050.heic</strong><span class="field__hint">Формат не поддерживается. Сохраните фото как JPG.</span></span></li>
          </ul>
          <div class="note">${ic('info')}<span>Модераторы часто просят фото санузла и кухни: добавьте их сразу, и предложение пройдёт проверку быстрее.</span></div>`;
        case 4: return `<h2>Обзор 360°</h2><p class="muted">Гости смогут осмотреть каждую комнату до брони, а в выдаче у предложения появится бейдж «360°». Шаг можно пропустить и вернуться к нему позже.</p>
          <ul class="list-plain panos">${D.panos.map(([name, img], i) => `<li class="pano-row">
            <button class="pano-row__img" type="button" data-pano-open="draft" data-pano-room="${i}" style="background-image:url('${img}')" aria-label="Посмотреть панораму: ${name}"><span>${ic('pano', 'icon--sm')}Посмотреть</span></button>
            <div class="field"><label for="pr-${i}">Название комнаты</label><input id="pr-${i}" value="${name}"></div>
            <button class="icon-btn" type="button" aria-label="Удалить панораму ${name}">${ic('trash', 'icon--sm')}</button>
          </li>`).join('')}</ul>
          <div class="drop drop--sm" tabindex="0" role="button" aria-label="Добавить панораму комнаты">${ic('pano', 'icon--lg')}<strong>Добавить панораму комнаты</strong><span class="field__hint">Снимите камерой 360° или в режиме «Панорама» на телефоне. JPG в равнопромежуточной проекции (2:1), от 4000 px по ширине.</span></div>`;
        case 5: return `<h2>Цена</h2><p class="muted">Цена за ночь для всех гостей. Скидки и цены по датам — позже, в календаре.</p>
          <div class="fields-2">
            <div class="field"><label for="w-price">Цена за ночь</label><div class="input-suffix"><input id="w-price" data-w-price type="text" inputmode="numeric" value="${st.price}"><span>₽</span></div><span class="field__hint">Похожие квартиры в центре: 3 900–5 600 ₽ (пример)</span></div>
            <div class="field"><label for="w-min">Минимум ночей</label><input id="w-min" type="number" inputmode="numeric" value="2" min="1"></div>
          </div>
          <div class="calc" aria-live="polite">
            <div><span>Гость платит</span><strong data-calc-guest>${rub(+st.price)}</strong></div>
            <div><span>${t('sup.pay.fee')} <span class="tag-example">${t('sup.pay.example')}</span></span><strong>размер ещё не решён</strong></div>
            <div><span>Вы получите</span><strong>цена минус комиссия</strong></div>
          </div>
          <fieldset class="fieldset"><legend>Условия отмены</legend><div class="radios">${W.cancel.map(([id, name, text]) => `<label class="radio radio--card"><input type="radio" name="cancel" value="${id}" ${st.cancel === id ? 'checked' : ''}><span><strong>${name}</strong><span class="muted">${text}</span></span></label>`).join('')}</div><p class="field__hint">Варианты отмены — пример до решения по оферте.</p></fieldset>`;
        case 6: {
          const base = today(); const late = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate() - base.getDate() < 10; const m = new Date(base.getFullYear(), base.getMonth() + (late ? 1 : 0), 1, 12); const first = (m.getDay() + 6) % 7; const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          const cells = []; for (let i = 0; i < first; i++) cells.push('<span class="cal__cell cal__cell--pad"></span>');
          for (let d = 1; d <= dim; d++) { const date = new Date(m.getFullYear(), m.getMonth(), d, 12); const off = Math.round((date - base) / DAY);
            cells.push(off < 0 ? `<span class="cal__cell cal__cell--past"><span class="cal__d">${d}</span></span>` : `<button class="cal__cell cal__cell--${st.closed.includes(off) ? 'closed' : 'free'}" type="button" data-w-day="${off}" aria-pressed="${st.closed.includes(off)}"><span class="cal__d">${d}</span><span class="cal__v">${st.closed.includes(off) ? 'Закрыто' : ''}</span></button>`); }
          return `<h2>Расписание и календарь</h2><p class="muted">Когда можно заехать и какие даты закрыты. Календарь потом меняется в разделе «Календарь».</p>
          <div class="fields-3">
            <div class="field"><label for="w-in">Заезд</label><select class="select select--field" id="w-in"><option>с 14:00</option><option>с 15:00</option><option>с 12:00</option></select></div>
            <div class="field"><label for="w-out">Выезд</label><select class="select select--field" id="w-out"><option>до 12:00</option><option>до 11:00</option></select></div>
            <div class="field"><label for="w-adv">Бронь не позже, чем</label><select class="select select--field" id="w-adv"><option>за 1 день</option><option>в день заезда</option></select></div>
          </div>
          <fieldset class="fieldset"><legend>Подтверждение брони</legend><div class="radios radios--2">
            <label class="radio radio--card"><input type="radio" name="conf" ${st.confirm === 'manual' ? 'checked' : ''}><span><strong>Вручную</strong><span class="muted">Вы принимаете каждую бронь. Деньги спишутся после вашего ответа</span></span></label>
            <label class="radio radio--card"><input type="radio" name="conf" ${st.confirm === 'instant' ? 'checked' : ''}><span><strong>Сразу</strong><span class="muted">Гость получает подтверждение мгновенно. Таких выше показывают в выдаче (пример)</span></span></label>
          </div></fieldset>
          <fieldset class="fieldset"><legend>Закрытые даты · ${m.toLocaleDateString('ru-RU', { month: 'long' })}</legend><p class="field__hint">Нажмите на день, чтобы закрыть его.</p>
            <div class="cal cal--sm">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((w) => `<span class="cal__wd">${w}</span>`).join('')}${cells.join('')}</div></fieldset>`;
        }
        case 7: return `<h2>Проверьте и отправьте</h2><p class="muted">Модератор проверит описание, фото и панорамы. Пока идёт проверка, предложение видно только вам.</p>
          <ul class="list-plain checklist">
            ${[['Категория', 'Жильё · ' + st.type, 1], ['Описание', esc(st.title), 2], ['Фото', D.photos.length + ' фото, обложка выбрана', 3], ['Обзор 360°', roomsLabel(D.panos.length), 4], ['Цена', rub(+st.price) + ' за ночь, минимум 2 ночи', 5], ['Расписание', 'заезд с 14:00, подтверждение вручную', 6]].map(([k, v, i]) => `<li><span class="checklist__ok">${ic('check', 'icon--sm')}</span><span><strong>${k}</strong><span class="muted">${v}</span></span><a class="link-quiet" href="#step-${i}">Изменить</a></li>`).join('')}
          </ul>
          <label class="agree"><input type="checkbox" data-agree ${st.agree ? 'checked' : ''}><span>Подтверждаю, что имею право сдавать это жильё и согласен с <a href="#" data-stub="ranking">правилами для партнёров</a></span></label>
          <p class="field__error" data-agree-err>${ic('info', 'icon--sm')}Отметьте согласие, чтобы отправить</p>`;
      }
      return '';
    };

    function draw() {
      const c = cur();
      document.title = t('wiz.title') + ' — ' + t('sup.title');
      if (c === 'done') {
        root.innerHTML = `<div class="wiz__done">
          <div class="success" role="status"><span class="success__mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
            <h1 tabindex="-1">${t('wiz.done.title')}</h1><p class="muted">${t('wiz.done.text')}</p></div>
          <div class="actions"><a class="btn btn--primary btn--lg" href="supplier.html#offers">${t('wiz.done.cta')}</a><a class="btn btn--ghost btn--lg" href="supplier-new.html#step-1">${t('wiz.done.more')}</a></div></div>`;
        return;
      }
      root.innerHTML = `
        <div class="wiz__rail">
          <a class="back-link" href="supplier.html#offers">${ic('back', 'icon--sm')}${t('sup.nav.offers')}</a>
          <h1 class="wiz__title" tabindex="-1">${t('wiz.title')}</h1>
          ${steps(c)}
        </div>
        <form class="wiz__form" novalidate data-wiz-form>
          <p class="wiz__count">${t('wiz.step', { i: c, n })}${W.steps[c - 1].optional ? ` · ${t('wiz.optional')}` : ''}</p>
          <div class="wiz__body">${stepBody(c)}</div>
          <div class="wiz__bar">
            ${c > 1 ? `<a class="btn btn--ghost" href="#step-${c - 1}">${ic('back', 'icon--sm')}${t('wiz.back')}</a>` : '<span></span>'}
            <div class="wiz__bar-r">
              <a class="btn btn--quiet" href="supplier.html#offers">${t('wiz.exit')}</a>
              ${c < n ? `<a class="btn btn--primary" href="#step-${c + 1}">${t('wiz.next')}${ic('arrow', 'icon--sm')}</a>` : `<button class="btn btn--primary" type="submit" data-wiz-submit>${t('wiz.submit')}</button>`}
            </div>
          </div>
        </form>
        ${preview()}`;
    }

    document.addEventListener('input', (e) => {
      if (e.target.matches('[data-w-title]')) { st.title = e.target.value; const c = $('[data-count-t]'); if (c) c.textContent = st.title.length; const pt = $('.wiz__preview .card__title'); if (pt) pt.textContent = st.title || 'Без названия'; }
      if (e.target.matches('[data-w-price]')) { st.price = e.target.value.replace(/\D/g, '') || 0; const g = $('[data-calc-guest]'); if (g) g.textContent = rub(+st.price); const pp = $('.wiz__preview .price'); if (pp) pp.innerHTML = `${rub(+st.price)} <small>${t('per.night')}</small>`; }
      if (e.target.matches('[data-agree]')) { st.agree = e.target.checked; $('.wiz__form').classList.remove('is-invalid'); }
    });
    document.addEventListener('click', (e) => {
      const d = e.target.closest('[data-w-day]');
      if (d) { const off = +d.dataset.wDay; const i = st.closed.indexOf(off); if (i >= 0) st.closed.splice(i, 1); else st.closed.push(off); draw(); const a = $(`[data-w-day="${off}"]`); if (a) a.focus(); }
    });
    document.addEventListener('submit', (e) => {
      if (!e.target.matches('[data-wiz-form]')) return;
      e.preventDefault();
      if (!st.agree) { e.target.classList.add('is-invalid'); $('[data-agree]').focus(); return; }
      const btn = $('[data-wiz-submit]'); btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Отправляем…';
      setTimeout(() => { location.hash = 'done'; }, 700);
    });
    addEventListener('hashchange', () => { draw(); scrollTo({ top: 0 }); const h = $('h1', root); if (h) h.focus({ preventScroll: true }); });
    draw();
  }

  /* ---------- Запуск ---------- */
  renderChrome();
  hydrateIcons();
  const pages = { start: renderStart, home: renderHome, search: renderSearch, own: renderOwn, partner: renderPartner, info: renderInfo, booking: renderBooking, confirm: renderConfirm, favorites: renderFavorites, 'partner-stub': renderPartnerStub, account: renderAccount, supplier: renderSupplier, wizard: renderWizard };
  (pages[document.body.dataset.page] || (() => {}))();
})();
