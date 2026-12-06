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
