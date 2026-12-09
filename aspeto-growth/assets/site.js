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
