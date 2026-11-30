/* Glossd site behaviour. Edit GLOSSD below to plug in payment links. */
window.GLOSSD = {
  wa: '351917261141',
  email: '', // business email (optional), e.g. hello@yourdomain
  // Paste the Stripe Payment Links here when they exist. Empty = buttons fall back to WhatsApp.
  calendly: '', // paste your Calendly link here, e.g. https://calendly.com/yourname/15min
  stripe: { test: 'https://buy.stripe.com/5kQ7sLfLQh191nh6tOfw408', pack1: 'https://buy.stripe.com/4gMeVd6bgdOX8PJ3hCfw40a', monthly: 'https://buy.stripe.com/cNi14n7fk6mv1nhg4ofw409', agency: '' },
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

  // before / after sliders: the visitor is in control (drag, tap, or tap the labels)
  $$('.ba').forEach(ba => {
    const set = x => ba.style.setProperty('--x', Math.max(0, Math.min(100, x)) + '%');
    set(50);
    if (!ba.querySelector('.hint')) { const h = document.createElement('span'); h.className = 'hint'; h.textContent = 'Drag to compare'; ba.appendChild(h); }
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


  // showroom switch component
  $$('.sw').forEach(sw => {
    const cars = JSON.parse(sw.dataset.cars), stage = $('.sw-stage', sw), bI = $('.b', stage), aI = $('.a', stage);
    const eye = $('.sw-eye b', sw), tag = $('.sw-tag', sw), cnt = $('.sw-ih em', sw), msgs = $('.sw-msgs', sw);
    const vB = $('[data-v=b]', sw), vA = $('[data-v=a]', sw), sV = $('#sw-views', sw), sM = $('#sw-msgs', sw);
    let cur = 0, raf, plusT, timers = [], on = false, touched = false;
    const COL = ['#25D366', '#3B82F6', '#A855F7', '#F59E0B'];
    const bump = el => { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 380 }); };
    const plus = () => { const p = document.createElement('span'); p.className = 'sw-plus'; p.textContent = '+' + (Math.floor(Math.random() * 24) + 6); p.style.left = (40 + Math.random() * 110) + 'px'; p.style.top = '54px'; stage.appendChild(p); setTimeout(() => p.remove(), 1300); };
    const count = (to, el, dur) => { const from = +el.textContent.replace(/\D/g, '') || 0, t0 = performance.now();
      return new Promise(res => { const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); };
    const renderMsgs = c => { msgs.innerHTML = c.msgs.map((m, i) => `<div class="sw-typing" data-i="${i}"><span><b></b><b></b><b></b></span>Buyer is typing…</div><div class="sw-msg" data-i="${i}"><i style="background:${COL[i % 4]}">${m[0]}</i><div><small>Buyer · just now</small>${m[1]}</div></div>`).join(''); };
    const set = async (v, user = true) => { if (v && !aI.complete) { try { await aI.decode(); } catch (e) { } } on = v; timers.forEach(clearTimeout); timers = []; clearInterval(plusT); if (user) { touched = true; sw.classList.add('used'); } sw.classList.toggle('on', v);
      vB.classList.toggle('act', !v); vA.classList.toggle('act', v); tag.textContent = v ? 'With Glossd' : 'Lot photo';
      $$('.sw-typing,.sw-msg', msgs).forEach(x => x.classList.remove('show'));
      const c = cars[cur];
      if (v) { aI.style.animation = 'none'; void aI.offsetWidth; aI.style.animation = '';
        sw.classList.remove('flashing'); void sw.offsetWidth; sw.classList.add('flashing');
        timers.push(setTimeout(() => { plusT = setInterval(plus, 170); count(c.hi, eye, 1900).then(() => { clearInterval(plusT); bump(eye.parentElement); }); count(c.hi, sV, 1900); }, 480));
        let t = 1200; c.msgs.forEach((m, i) => { const ty = $(`.sw-typing[data-i="${i}"]`, msgs), ms = $(`.sw-msg[data-i="${i}"]`, msgs);
          timers.push(setTimeout(() => ty.classList.add('show'), t)); t += 1000;
          timers.push(setTimeout(() => { ty.classList.remove('show'); ms.classList.add('show'); cnt.textContent = (i + 1) + ' new'; sM.textContent = i + 1; bump(cnt); }, t)); t += 320; });
      } else { count(c.lo, eye, 500); count(c.lo, sV, 500); cnt.textContent = '0 new'; sM.textContent = '0'; }
    };
    const load = i => { cur = i; const c = cars[i]; stage.classList.add('swap'); setTimeout(() => stage.classList.remove('swap'), 450); bI.src = c.b; aI.src = c.a; bI.alt = c.name + ' on a dealer lot'; aI.alt = c.name + ' in a Glossd studio photo';
      $$('.sw-cars button', sw).forEach((b, j) => b.classList.toggle('act', j === i)); renderMsgs(c); eye.textContent = c.lo; sV.textContent = c.lo; cnt.textContent = '0 new'; sM.textContent = '0';
      $('.sw-name', sw).textContent = c.name + (c.real ? ' · real dealer listing' : ' · sample car'); set(false, false); sw.classList.remove('used'); };
    $$('.sw-cars button', sw).forEach((b, j) => b.onclick = () => load(j));
    vB.onclick = () => set(false); vA.onclick = () => set(true); stage.onclick = () => set(!on);
    cars.forEach(c => { const i = new Image(); i.src = c.a; });
    load(0);

  });

  // calendly / sales call buttons
  $$('[data-call]').forEach(a => { if (G.calendly) { a.href = G.calendly; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = waLink(a.dataset.call || 'Hi Glossd, I would like to book a quick call.'); a.target = '_blank'; a.rel = 'noopener'; } });
  // count-up numbers
  const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; cio.unobserve(e.target); const el = e.target, to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now();
    const st = t => { const k = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }), { threshold: .4 });
  $$('[data-count]').forEach(el => cio.observe(el));
  // videos play only when visible
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => { }); } else v.pause(); }), { threshold: .25 });
  $$('video[data-auto]').forEach(v => { v.muted = true; v.playsInline = true; vio.observe(v); });

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
