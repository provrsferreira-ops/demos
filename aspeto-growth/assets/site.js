/* Aspeto Growth site behaviour */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hdr = $('.hdr'), mcta = $('.mcta'), end = $('#end');
  const onScroll = () => {
    if (hdr) hdr.classList.toggle('solid', scrollY > 30);
    if (mcta) mcta.classList.toggle('show', scrollY > innerHeight * 0.6 && (!end || end.getBoundingClientRect().top > innerHeight));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv').forEach(el => { el.style.transitionDelay = (el.dataset.d || 0) + 'ms'; io.observe(el); });

  // before / after: the visitor is in control (drag, or tap the labels)
  $$('.ba').forEach(ba => {
    const set = x => ba.style.setProperty('--x', Math.max(0, Math.min(100, x)) + '%');
    set(50);
    let drag = false;
    const move = cx => { const r = ba.getBoundingClientRect(); set((cx - r.left) / r.width * 100); };
    ba.addEventListener('pointerdown', e => { if (e.target.classList.contains('t')) return; drag = true; ba.classList.add('touched'); ba.classList.remove('anim'); ba.setPointerCapture(e.pointerId); move(e.clientX); });
    ba.addEventListener('pointermove', e => { if (drag) move(e.clientX); });
    ba.addEventListener('pointerup', () => { drag = false; });
    ba.addEventListener('pointercancel', () => { drag = false; });
    const l = ba.querySelector('.t.l'), r = ba.querySelector('.t.r');
    if (l) l.addEventListener('click', e => { e.stopPropagation(); ba.classList.add('touched', 'anim'); set(100); });
    if (r) r.addEventListener('click', e => { e.stopPropagation(); ba.classList.add('touched', 'anim'); set(0); });
  });
})();
/* agency form: save the request, then open WhatsApp with the details */
(function () {
  const f = document.getElementById('agForm'); if (!f || !window.AG) return;
  const SB = 'https://czpmrmyubbqofzcbmgdb.supabase.co', KEY = 'sb_publishable_AdfnVFYozK79nudKomuxww_-924Ep-5';
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), m = document.getElementById('agMsg'), b = f.querySelector('button');
    b.disabled = true;
    const row = { email: d.email.trim(), name: d.name.trim(), showroom: d.agency.trim(), country: (d.city || '').trim() || null, source: 'aspeto-agency', page: location.pathname, consent: true,
      answers: { role: d.role, agents: d.agents || null, listings: d.listings, whatsapp: (d.wa || '').trim() || null, lang: AG.lang } };
    let ok = false;
    try { const r = await fetch(SB + '/rest/v1/glossd_leads', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }); ok = r.ok; } catch (_) {}
    m.hidden = false; m.className = 'msg' + (ok ? '' : ' err'); m.textContent = ok ? AG.ok : AG.err;
    const txt = (AG.lang === 'pt' ? 'Olá Aspeto Growth, quero marcar uma reunião.' : 'Hi Aspeto Growth, I would like to book a call.') + `\n${row.showroom} · ${row.name} (${d.role})\n${d.listings} ${AG.lang === 'pt' ? 'imóveis/mês' : 'listings/month'}${d.agents ? ' · ' + d.agents + (AG.lang === 'pt' ? ' consultores' : ' agents') : ''}${row.country ? ' · ' + row.country : ''}`;
    setTimeout(() => { location.href = 'https://wa.me/' + AG.wa + '?text=' + encodeURIComponent(txt); }, ok ? 900 : 300);
    b.disabled = false;
  });
})();

/* agencies page: monthly / yearly switch on the plan cards */
(function () {
  var sw = document.querySelectorAll('[data-cy]'); if (!sw.length) return;
  sw.forEach(function (b) {
    b.addEventListener('click', function () {
      var y = b.dataset.cy === 'ano';
      sw.forEach(function (x) { x.classList.toggle('on', x === b); });
      document.querySelectorAll('.amt[data-m]').forEach(function (a) { a.innerHTML = y ? a.dataset.y : a.dataset.m; });
      document.querySelectorAll('.ynote').forEach(function (n) { n.hidden = !y; });
      document.querySelectorAll('[data-planlink]').forEach(function (l) { l.href = l.dataset.href + '&ciclo=' + b.dataset.cy; });
    });
  });
})();

/* hero studio: switch the example by service; on a mouse, the split follows the pointer (always the visitor's own movement) */
(function () {
  var st = document.querySelector('[data-studio]'); if (!st) return;
  var ba = st.querySelector('.ba'), imgs = ba.querySelectorAll('img'), base = imgs[0].getAttribute('src').replace(/[^/]+$/, '');
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hover) {
    ba.addEventListener('pointermove', function (e) {
      if (e.buttons) return; var r = ba.getBoundingClientRect();
      ba.style.setProperty('--x', Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)) + '%'); st.classList.add('used');
    });
  } else ba.addEventListener('pointerdown', function () { st.classList.add('used'); });
  var chips = st.querySelectorAll('[data-k]');
  function show(k) {
    chips.forEach(function (c) { var on = c.dataset.k === k; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
    ba.classList.add('swap');
    var a = new Image(), b = new Image(), n = 0;
    function done() { if (++n < 2) return; imgs[0].src = a.src; imgs[1].src = b.src; requestAnimationFrame(function () { ba.classList.remove('swap'); }); }
    a.onload = b.onload = a.onerror = b.onerror = done; a.src = base + k + '_b.jpg'; b.src = base + k + '_a.jpg';
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { show(c.dataset.k); }); });
  document.querySelectorAll('[data-show]').forEach(function (b) {
    b.addEventListener('click', function () { show(b.dataset.show); st.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  });
})();

/* plan calculator: cheapest option for the number of properties a month */
(function () {
  var c = document.querySelector('[data-calc]'); if (!c) return;
  var names = JSON.parse(c.dataset.names), links = JSON.parse(c.dataset.links), r = c.querySelector('[data-r]');
  var fmt = function (v) { return '€' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  function calc() {
    var n = +r.value, x = function (q) { return Math.max(0, n - q) * 19; };
    var opts = [49 * n, 99 + x(5), 249 + x(15), 449 + x(30)];
    var best = opts.indexOf(Math.min.apply(null, opts)); if (best === 0 && n > 2) best = 1;
    var price = opts[best], save = 49 * n - price;
    c.querySelector('[data-n]').textContent = n;
    c.querySelector('[data-name]').textContent = names[best];
    c.querySelector('[data-price]').textContent = fmt(price);
    c.querySelector('[data-each]').textContent = fmt(price / n) + ' ' + c.dataset.eachlbl;
    var s = c.querySelector('[data-savetxt]'); s.textContent = save > 0 ? c.dataset.save.replace('{x}', String(Math.round(save)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')) : ''; s.hidden = save <= 0;
    var go = c.querySelector('a[data-go]'); go.href = links[best];
    r.style.setProperty('--p', ((n - 1) / 39 * 100) + '%');
  }
  var go = c.querySelector('a[data-go]'), lbl = go.textContent;
  function run() { calc(); go.textContent = lbl + ' ' + c.querySelector('[data-name]').textContent; }
  r.addEventListener('input', run); run();
})();
