/* Glossd site behaviour. Edit GLOSSD below to plug in payment links. */
window.GLOSSD = {
  wa: '351917261141',
  email: '', // business email (optional), e.g. hello@yourdomain
  // Paste the Stripe Payment Links here when they exist. Empty = buttons fall back to WhatsApp.
  stripe: { test: '', monthly: '', agency: '' },
  sb: {
    url: 'https://czpmrmyubbqofzcbmgdb.supabase.co',
    key: 'sb_publishable_AdfnVFYozK79nudKomuxww_-924Ep-5'
  }
};
(function () {
  const G = window.GLOSSD;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const waLink = t => 'https://wa.me/' + G.wa + '?text=' + encodeURIComponent(t);
  G.waLink = waLink;

  // header state + sticky mobile CTA
  const hdr = $('.hdr'), mcta = $('.mcta');
  const onScroll = () => {
    const y = scrollY;
    if (hdr) hdr.classList.toggle('solid', y > 30);
    if (mcta) {
      const end = $('#end');
      const endTop = end ? end.getBoundingClientRect().top : 1e9;
      mcta.classList.toggle('show', y > innerHeight * 0.6 && endTop > innerHeight);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile drawer
  const dr = $('.drawer');
  $$('[data-open-menu]').forEach(b => b.onclick = () => { dr.classList.add('open'); document.body.style.overflow = 'hidden'; });
  $$('[data-close-menu]').forEach(b => b.onclick = () => { dr.classList.remove('open'); document.body.style.overflow = ''; });

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (el.dataset.d || 0) + 'ms'; io.observe(el); });

  // before / after sliders (auto sweep until touched)
  $$('.ba').forEach(ba => {
    let user = false, t0 = performance.now();
    const set = x => ba.style.setProperty('--x', Math.max(0, Math.min(100, x)) + '%');
    const sweep = t => { if (user) return; set(50 + 34 * Math.sin((t - t0) / 1500)); requestAnimationFrame(sweep); };
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { t0 = performance.now(); requestAnimationFrame(sweep); io2.disconnect(); } }));
    io2.observe(ba);
    const move = cx => { const r = ba.getBoundingClientRect(); set((cx - r.left) / r.width * 100); };
    ba.addEventListener('pointerdown', e => { user = true; ba.setPointerCapture(e.pointerId); move(e.clientX); });
    ba.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') { if (e.pointerType === 'mouse' && !e.buttons && !user) return; user = true; move(e.clientX); } });
  });

  // currency switcher (prices are shown in EUR; other currencies are approximate)
  const RATES = { EUR: [1, '€', ''], USD: [1.08, '$', ''], GBP: [0.86, '£', ''], AED: [3.97, '', ' AED'], ZAR: [19.5, 'R', ''] };
  const fmt = (eur, c) => { const [r, p, s] = RATES[c]; let v = eur * r; v = v >= 1000 ? Math.round(v / 10) * 10 : v >= 100 ? Math.round(v) : Math.round(v); return p + v.toLocaleString('en-US') + s; };
  const setCur = c => {
    $$('[data-eur]').forEach(el => { el.textContent = fmt(+el.dataset.eur, c); });
    $$('.cur button').forEach(b => b.classList.toggle('on', b.dataset.c === c));
    $$('[data-approx]').forEach(el => el.style.display = c === 'EUR' ? 'none' : '');
    try { localStorage.setItem('glossd-cur', c); } catch (e) { }
  };
  if ($('.cur')) {
    $$('.cur button').forEach(b => b.onclick = () => setCur(b.dataset.c));
    let c = 'EUR'; try { c = localStorage.getItem('glossd-cur') || document.body.dataset.cur || 'EUR'; } catch (e) { }
    setCur(RATES[c] ? c : 'EUR');
  } else if (document.body.dataset.cur && document.body.dataset.cur !== 'EUR') {
    $$('[data-eur]').forEach(el => { el.textContent = fmt(+el.dataset.eur, document.body.dataset.cur); });
  }

  // checkout buttons: Stripe link if set, otherwise order on WhatsApp
  const PLAN = { test: 'the Studio Test (2 cars)', monthly: 'the Monthly plan (20 cars)', agency: 'Agency Mode' };
  $$('[data-checkout]').forEach(a => {
    const k = a.dataset.checkout, link = G.stripe[k];
    if (link) { a.href = link; a.rel = 'noopener'; }
    else {
      a.href = waLink('Hi Glossd, I would like to start ' + PLAN[k] + '.');
      a.target = '_blank'; a.rel = 'noopener';
      const lbl = a.querySelector('.lbl'); if (lbl && a.dataset.walabel) lbl.textContent = a.dataset.walabel;
      const sec = a.parentElement && a.parentElement.querySelector('.secure'); if (sec) sec.style.display = 'none';
    }
  });
  if (!G.stripe.test && !G.stripe.monthly && !G.stripe.agency) $$('[data-needs-stripe]').forEach(el => el.style.display = 'none');
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  // lead capture (insert-only table)
  G.saveLead = async (data) => {
    const body = Object.assign({ page: location.pathname.slice(0, 300), consent: true }, data);
    try {
      const r = await fetch(G.sb.url + '/rest/v1/glossd_leads', {
        method: 'POST',
        headers: { apikey: G.sb.key, Authorization: 'Bearer ' + G.sb.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(body)
      });
      return r.ok;
    } catch (e) { return false; }
  };
  G.validEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

  // generic email forms: <form data-lead="source">
  $$('form[data-lead]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(f).entries()), err = $('.err', f), ok = $('.ok-msg', f);
    if (!G.validEmail(fd.email || '')) { err.textContent = 'Please enter a valid email.'; return; }
    if (!f.querySelector('[name=consent]').checked) { err.textContent = 'Please tick the box so we can email you.'; return; }
    err.textContent = '';
    const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Sending…';
    const saved = await G.saveLead({ email: fd.email, name: fd.name || null, showroom: fd.showroom || null, country: fd.country || null, source: f.dataset.lead });
    btn.disabled = false; btn.textContent = btn.dataset.label || 'Send';
    if (saved) { ok.style.display = 'block'; f.reset(); }
    else err.textContent = 'Something went wrong. Message us on WhatsApp instead.';
  }));

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
