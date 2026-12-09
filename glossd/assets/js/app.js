/* Glossd client area + admin. Needs supabase-js v2 (window.supabase) and JSZip for zip downloads. */
(() => {
const CFG = window.GLOSSD_APP;
const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
const B = 'glossd-uploads';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MODE = document.body.dataset.mode; // 'client' | 'admin'
const ICON = {
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>',
};
const BRAND = CFG.brand || 'glossd';
const T = Object.assign({
  cancelJob: 'Cancel this upload', cancelQ: t => `Cancel "${t}"? Do this only if you sent it by mistake. Nothing is charged.`, cancelled: 'Cancelled. Nothing was charged.',
  cancelLate: 'We have already started editing this one, so it can no longer be cancelled. Message us if something is wrong.', cancelPaid: 'This one is already paid. Message us and we will sort it out.',
  archive: 'Archive', unarchive: 'Show in the list again', archived: 'Archived. It is still in "Show archived".', unarchived: 'Back in the list.',
  showArch: n => `Show archived (${n})`, hideArch: 'Hide archived',
  slBase: n => `${n} in the plan`, slRoll: (n, m) => `+${n} carried over from ${m}`, slExtra: n => `+${n} extra`,
  slUsed: (u, t) => `<b>${u} of ${t}</b> used this month`, slNote: (q, m) => `Unused ones carry over to ${m} (up to ${q}).`,
  slMoreH: 'Need more this month?', slMoreP: p => `€${p} each · open instantly after payment`, slFullH: m => `${m} is full`,
  slBuy: 'Open more', slBuyN: (n, t) => `Open ${n} more · €${t}`, slAskOwner: 'Ask your director to open more.',
  slWa: (n, m, t, a) => `Hi, I'd like to open ${n} more in ${m}${a ? ' for ' + a : ''} (€${t}).`, slFullToast: m => `You've used all of ${m}. Open more to keep sending.`,
  slNewMonth: (m, t, r) => `New month: ${m} · ${t} open${r ? ` (${r} carried over)` : ''}`,
  status: { uploading: 'Uploading', awaiting_payment: 'Awaiting payment', received: 'Received', in_studio: 'In the studio', ready: 'Ready' },
  shots: ['Front 3/4', 'Side', 'Rear 3/4', 'Front', 'Rear', 'Wheel', 'Interior', 'Dashboard'], maxp: 12, locale: 'en-GB', zip: 'glossd',
  preparing: 'Preparing…', dlFail: 'Download failed. Try again.', create: 'Create my account', login: 'Log in',
  created: 'Account created. Check your email to confirm it, then log in.', wrong: 'Wrong email or password.', confirm: 'Please confirm your email first (check your inbox).',
  hi: 'Hi', item: 'car', items: 'cars', newItem: 'New car',
  planMonthly: (u, q = 20) => `<span class="pill gold">DEALER PLAN</span><div style="flex:1;min-width:200px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><b>${u} of ${q} cars this month</b><span class="small">Every car delivered within 48 hours</span></div><div class="bar"><i style="width:${Math.min(100, u / q * 100)}%"></i></div></div>`,
  planPack: () => `<span class="pill">GLOSS PACK</span><div style="flex:1;min-width:200px;font-size:14px"><b>Pay per car.</b> <span class="small">Selling more than 5 cars a month? The dealer plan covers 20 cars for €399.</span></div><a class="btn sec sm" href="${CFG.site}pricing/">See dealer plan</a>`,
  emptyH: 'Send your first car', emptyP: 'Take the photos right now with your phone, or pick them from your gallery or computer. Studio photos are back within 48 hours.',
  sent: n => `${n} photo${n === 1 ? '' : 's'} sent`, delivered: 'Delivered ', afterPay: 'Starts after payment', readyBy: 'Ready by ',
  pay: 'Pay to start · €29', noPayLink: 'Payment link on its way', download: 'Download studio photos',
  count: (n, m) => `${n} of ${m} photos`, maxMsg: m => `Up to ${m} photos per car`, createFail: 'Could not create the car. Try again.',
  uploading: (i, n) => `Uploading photo ${i} of ${n}…`, upFail: 'Upload failed. Check your connection and try again.',
  doneT: p => p ? 'Photos received. Pay to start the studio.' : 'In the studio. Back within 48 hours.',
  doneP: (p, n, d) => p ? `We have your ${n} photos. As soon as the payment goes through, your car goes into the studio and you get it back within 48 hours.` : `We have your ${n} photos. You'll find the studio photos right here, ready by ${d}.`,
}, CFG.t || {});
const STATUS = T.status;
const STEP = { uploading: 0, awaiting_payment: 0, received: 1, in_studio: 2, ready: 3 };
const SHOTS = T.shots;
const MAXP = T.maxp;
const fmt = d => new Date(d).toLocaleString(T.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const due = c => new Date(new Date(c.submitted_at || c.created_at).getTime() + 48 * 3600e3);

function toast(t) { let e = $('.toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2600); }
function lightbox(src) { const d = document.createElement('div'); d.className = 'lb'; d.innerHTML = `<img src="${src}" alt="">`; d.onclick = () => d.remove(); document.body.append(d); }
document.addEventListener('click', e => { const i = e.target.closest('[data-zoom]'); if (i) lightbox(i.dataset.zoom || i.src); });

const shrink = fl => new Promise(res => {
  const img = new Image();
  img.onload = () => { const M = 2560, r = Math.min(1, M / Math.max(img.width, img.height)); if (r === 1 && fl.size < 4e6 && fl.type === 'image/jpeg') { res(fl); return; }
    const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob(b => res(b || fl), 'image/jpeg', .9); };
  img.onerror = () => res(fl); img.src = URL.createObjectURL(fl);
});
async function listFiles(prefix) {
  const { data, error } = await sb.storage.from(B).list(prefix, { limit: 100, sortBy: { column: 'name', order: 'asc' } });
  if (error) return [];
  return data.filter(f => f.id).map(f => prefix + '/' + f.name);
}
async function signed(paths, dl) {
  if (!paths.length) return [];
  const { data } = await sb.storage.from(B).createSignedUrls(paths, 3600, dl ? { download: true } : undefined);
  return (data || []).map(d => d.signedUrl);
}
async function zipDownload(paths, name, btn) {
  const old = btn.innerHTML; btn.disabled = true; btn.textContent = T.preparing;
  try {
    const urls = await signed(paths); const z = new JSZip();
    let n = 0;
    for (const [i, url] of urls.entries()) { const b = await fetch(url).then(r => r.blob()); z.file(paths[i].split('/').pop(), b); btn.textContent = `Preparing ${++n}/${urls.length}…`; }
    const blob = await z.generateAsync({ type: 'blob' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '-' + T.zip + '.zip'; a.click();
  } catch (e) { toast(T.dlFail); }
  btn.disabled = false; btn.innerHTML = old;
}

/* invite and referral codes arrive in the link; keep them until the person is signed in */
(() => { const q = new URLSearchParams(location.search); try { if (q.get('ref')) localStorage.setItem('glossd_ref', q.get('ref').slice(0, 16)); if (q.get('convite')) localStorage.setItem('aspeto_invite', q.get('convite').slice(0, 24)); if (q.get('plano')) localStorage.setItem('aspeto_plan', JSON.stringify({ plan: q.get('plano').slice(0, 12), interval: q.get('ciclo') === 'ano' ? 'year' : 'month' })); } catch (e) {} })();

/* ---------------- AUTH ---------------- */
let session = null, me = null;
function showAuth() {
  $('#auth').classList.remove('hide'); $('#dash').classList.add('hide'); $('#who').classList.add('hide');
}
function bindAuth() {
  const box = $('#auth'); if (!box) return;
  let mode = 'up';
  const setMode = m => { mode = m; $$('.tabs button', box).forEach(b => b.classList.toggle('on', b.dataset.m === m)); $$('[data-up]', box).forEach(e => e.classList.toggle('hide', m !== 'up')); $('#authBtn').textContent = m === 'up' ? T.create : T.login; $('#authMsg').className = 'hide'; };
  $$('.tabs button', box).forEach(b => b.onclick = () => setMode(b.dataset.m));
  if (MODE === 'admin' || /login/.test(location.hash)) setMode('in');
  $('#authForm').onsubmit = async e => {
    e.preventDefault(); const f = e.target, m = $('#authMsg'), btn = $('#authBtn');
    const email = f.email.value.trim(), password = f.password.value;
    btn.disabled = true; m.className = 'hide';
    let r;
    if (mode === 'up') {
      r = await sb.auth.signUp({ email, password, options: { data: { name: f.name.value.trim() } } });
      if (!r.error && r.data.user) localStorage.setItem('glossd_signup', JSON.stringify({ name: f.name.value.trim(), company: f.company.value.trim(), whatsapp: f.whatsapp.value.trim(), who: (f.who.value || ''), agency: f.agency ? f.agency.value.trim() : '' }));
      if (!r.error && !r.data.session) { m.className = 'msg ok'; btn.disabled = false; setMode('in'); m.className = 'msg ok'; m.textContent = T.created; return; }
    } else r = await sb.auth.signInWithPassword({ email, password });
    btn.disabled = false;
    if (r.error) { m.className = 'msg err'; m.textContent = /Invalid login/.test(r.error.message) ? T.wrong : /confirm/i.test(r.error.message) ? T.confirm : r.error.message; return; }
  };
}
async function ensureClient() {
  const { data } = await sb.from('glossd_clients').select('*').eq('id', session.user.id).maybeSingle();
  if (data) return data;
  let extra = {}; try { extra = JSON.parse(localStorage.getItem('glossd_signup') || '{}'); } catch (e) {}
  let ref = null; try { ref = localStorage.getItem('glossd_ref'); } catch (e) {}
  const row = { id: session.user.id, email: session.user.email, name: extra.name || session.user.user_metadata?.name || null, company: extra.who === 'private' ? null : (extra.company || extra.agency || null), whatsapp: extra.whatsapp || null, ...(CFG.team && ref ? { ref_by_code: ref } : {}) };
  const { data: d2 } = await sb.from('glossd_clients').insert(row).select().single();
  return d2 || row;
}
let booted = null;
async function onSession(s) {
  const key = s ? s.user.id : 'none'; if (booted === key) return; booted = key;
  session = s;
  if (!s) { showAuth(); return; }
  $('#auth').classList.add('hide'); $('#who').classList.remove('hide');
  $('#whoEmail').textContent = s.user.email;
  if (MODE === 'admin') {
    const { data: isA } = await sb.rpc('glossd_is_admin');
    if (!isA && CFG.adminBrand && CFG.editors !== false) { const { data: isE } = await sb.rpc('aspeto_is_editor', { p_brand: CFG.adminBrand }); if (isE) { Admin.editor = true; document.body.classList.add('is-editor'); $('#dash').classList.remove('hide'); Admin.load(); return; } }
    if (!isA) { $('#dash').classList.remove('hide'); $('#dash').innerHTML = '<div class="empty card"><h2>No admin access</h2><p>This account is not an admin.</p></div>'; return; }
    $('#dash').classList.remove('hide'); Admin.load(); Push.init(); return;
  }
  me = await ensureClient();
  $('#dash').classList.remove('hide');
  if (CFG.team) await Team.boot();
  if (CFG.plans) await Plans.pending();
  const qs = new URLSearchParams(location.search);
  if (qs.get('pago')) { toast(qs.get('pago') === 'plano' && T.planToast ? T.planToast : (T.paidToast || 'Payment received')); setTimeout(() => Client.load(), 6000); history.replaceState(null, '', location.pathname); }
  if (qs.get('pack') && $('#sheet')) { setTimeout(() => Sheet.open(), 400); history.replaceState(null, '', location.pathname); }
  $('#hi').textContent = T.hi + (me.name ? ', ' + me.name.split(' ')[0] : '') + '.';
  Client.load();
}
$('#logout') && ($('#logout').onclick = async () => { await sb.auth.signOut(); location.reload(); });

/* admin: this month's slots per monthly client / agency, and a manual top-up (paid outside Stripe) */
const AdminSlots = {
  args(k) { const [t, id] = k.split(':'); return { p_client: t === 'c' ? id : null, p_agency: t === 'a' ? id : null }; },
  show(k, s) { const el = $(`[data-slinfo="${k}"]`); if (el && s && s.active) el.textContent = `${new Date(s.month + 'T12:00').toLocaleDateString('en', { month: 'short' })}: ${s.used}/${s.total} used (${s.base} plan${s.rollover ? ' +' + s.rollover + ' carried' : ''}${s.extra ? ' +' + s.extra + ' extra' : ''})`; },
  fill() {
    $$('[data-slinfo]').forEach(async el => { const k = el.dataset.slinfo; const { data } = await sb.rpc('aspeto_admin_slots', this.args(k)); this.show(k, data); });
    $$('[data-sladd]').forEach(b => b.onclick = async () => {
      const n = parseInt(prompt('How many extra properties to open this month? (use a negative number to remove)', '5'), 10); if (!n) return;
      const { data, error } = await sb.rpc('aspeto_admin_slots', Object.assign(this.args(b.dataset.sladd), { p_add: n }));
      toast(error ? 'Could not save' : `Done: ${data.left} left this month`); this.show(b.dataset.sladd, data);
    });
  },
};

/* ---------------- CLIENT ---------------- */
const Client = {
  cars: [],
  async load() {
    const { data } = await sb.from('glossd_cars').select('*').eq('brand', BRAND).order('created_at', { ascending: false });
    const all = (data || []).filter(c => c.status !== 'cancelled' && (c.status !== 'uploading' || Date.now() - new Date(c.created_at) < 3600e3));
    this.personal = all.filter(c => !c.agency_id && c.client_id === session.user.id);
    this.cars = CFG.team && Team.space ? all.filter(c => c.agency_id === Team.space) : (CFG.team ? this.personal : all);
    if (CFG.team) Team.tabs();
    this.slots = null;
    if (CFG.slots) { const a = CFG.team && Team.space ? Team.agencies.find(x => x.id === Team.space) : null; if (a ? a.plan === 'monthly' : (!Team.space && me.plan === 'monthly')) this.slots = await Slots.load(a ? a.id : null); }
    this.plan(); this.render();
  },
  plan() {
    const p = $('#plan'); const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    const used = this.cars.filter(c => c.submitted_at && new Date(c.submitted_at) >= month).length;
    if (CFG.team && Team.space) { p.innerHTML = Team.card(this.cars); Team.bindCard(); Plans.bind(p); if (this.slots && this.slots.active && Team.owner()) { const a = Team.agencies.find(x => x.id === Team.space); Slots.bind(Team.space, (a && a.extra_price) || 29); } return; }
    if (me.plan !== 'monthly' && CFG.simple) { p.innerHTML = `<div class="simple"><p>${T.simpleH(CFG.levels[0].price)} <span class="small">${T.simpleP}</span></p>${Plans.card((CFG.plans || []).some(x => !x.agency) ? 'consultor' : 'agency')}</div>` + (CFG.team ? Team.extras() : ''); if (CFG.team) Team.bindCard(); Plans.bind(p); return; }
    if (me.plan !== 'monthly' && CFG.levels) { p.innerHTML = Levels.card(this.cars) + (CFG.team ? Team.extras() : ''); Levels.celebrate(this.cars); if (CFG.team) Team.bindCard(); if (CFG.plans) Plans.bind(p); return; }
    if (this.slots && this.slots.active) { p.innerHTML = `<div class="team">${Slots.inner(this.slots, { plan: CFG.monthly ? CFG.monthly.name : '', buy: true, price: CFG.monthly ? CFG.monthly.extra : 19 })}</div>` + (CFG.team ? Team.extras() : ''); Slots.bind(null, CFG.monthly ? CFG.monthly.extra : 19); if (CFG.team) Team.bindCard(); Slots.newMonth(session.user.id, this.slots); return; }
    p.innerHTML = me.plan === 'monthly' ? T.planMonthly(used, me.quota || 20) : T.planPack();
  },
  async render() {
    const el = $('#cars');
    if (!this.cars.length) { el.innerHTML = (CFG.dropzone ? `<label class="dropzone big" style="grid-column:1/-1" data-drop>${ICON.img}<b>${T.dropH}</b><span>${T.dropP}</span><input type="file" accept="image/*" multiple hidden data-dropinput></label>` : `<div class="empty card" style="grid-column:1/-1"><div class="ic">${ICON.cam}</div><h2>${T.emptyH}</h2><p>${T.emptyP}</p><button class="btn pri lg" data-new>${ICON.plus} ${T.newItem}</button></div>`); Drop.bind(); return; }
    const unpaid = this.cars.filter(c => CFG.payToDownload ? (!c.paid && !c.agency_id && c.status !== 'uploading') : c.status === 'awaiting_payment');
    if (CFG.checkout && !(CFG.team && Team.space) && unpaid.length) {
      const q = Levels.quote(this.cars, unpaid.length);
      const extra = unpaid.reduce((t, c) => t + ((c.options && +c.options.addons_due) || 0), 0); if (extra) { q.total += extra; q.extra = extra; }
      var payAll = `<div class="card payall" style="grid-column:1/-1"><div><b>${T.payAllH(unpaid.length, q.total)}</b><div class="small">${T.payAllP(q)}</div></div><button class="btn pri lg" data-payall>${T.payAllBtn(q.total)}</button></div>`;
    }
    const drop = CFG.dropzone ? `<label class="dropzone" style="grid-column:1/-1" data-drop>${ICON.img}<b>${T.dropH}</b><span>${T.dropP}</span><input type="file" accept="image/*" multiple hidden data-dropinput></label>` : '';
    const banner = (CFG.checkout && !(CFG.team && Team.space)) ? (payAll || '') : (CFG.stripe2 && unpaid.length >= 2 && (!CFG.levels || Levels.current(this.cars).price * 2 > 89)) ? `<div class="card plan" style="grid-column:1/-1;background:#FFF7DA;border-color:#F1DE9B"><div style="flex:1;min-width:220px;font-size:14px">${T.pay2Text}</div><a class="btn pri" href="${this.payUrl(unpaid[0], CFG.stripe2)}">${T.pay2}</a></div>` : '';
    setTimeout(() => this.afterRender(), 0);
    const arch = c => !!(c.options && c.options.archived);
    const list = this.cars.filter(c => this.showArch || !arch(c)), nArch = this.cars.filter(arch).length;
    const mine = c => c.client_id === session.user.id || (c.agency_id && CFG.team && Team.owner(c.agency_id));
    const own = c => !(c.paid && !c.agency_id && !(c.options && (c.options.slot || c.options.free_credit)));
    const tools = c => !mine(c) || !T.cancelJob ? '' : ['received', 'awaiting_payment'].includes(c.status) && own(c) ? `<button class="linkbtn" type="button" data-cancel="${c.id}">${T.cancelJob}</button>`
      : c.status === 'ready' && (c.paid || c.agency_id || !CFG.payToDownload) ? `<button class="linkbtn" type="button" data-arch="${c.id}" data-on="${arch(c) ? '' : '1'}">${arch(c) ? T.unarchive : T.archive}</button>` : '';
    const archBtn = nArch && T.showArch ? `<div style="grid-column:1/-1;text-align:center"><button class="linkbtn" type="button" data-showarch>${this.showArch ? T.hideArch : T.showArch(nArch)}</button></div>` : '';
    el.innerHTML = drop + banner + list.map(c => {
      const st = STEP[c.status];
      return `<article class="card car" data-id="${c.id}"><div class="ph" data-cover><span class="badge st s-${c.status}${CFG.payToDownload && !c.paid && c.status === 'ready' ? ' s-awaiting_payment' : ''}">${CFG.payToDownload && !c.paid && c.status === 'ready' ? T.readyUnpaid : STATUS[c.status]}</span></div><div class="bd">
      <h3>${esc(c.title)}</h3>
      <div class="steps ${c.status === 'ready' ? 'done' : ''}"><i class="${st >= 1 ? 'on' : ''}"></i><i class="${st >= 2 ? 'on' : ''}"></i><i class="${st >= 3 ? 'on' : ''}"></i></div>
      <div class="meta"><span>${T.sent(c.photos_in)}</span><span>${c.status === 'ready' ? T.delivered + fmt(c.ready_at) : c.status === 'awaiting_payment' ? T.afterPay : T.readyBy + fmt(due(c))}</span></div>
      ${(c.options && (c.options.services || []).includes('staging virtual') && T.stagingNote) ? `<div class="small">${T.stagingNote}</div>` : ''}
      <div class="thumbs" data-out></div>
      ${CFG.payToDownload && !c.paid && !c.agency_id && c.status === 'ready' ? `<button class="btn pri full" data-payall>${T.payUnlock(Levels.quote(this.cars, 1).total)}</button>` : ''}
      ${CFG.payToDownload && !c.paid && !c.agency_id && c.status !== 'ready' ? `<div class="small">${T.payLater}</div>` : ''}
      ${c.status === 'awaiting_payment' && c.paid && c.options && c.options.addons_due && T.payExtras ? `<button class="btn pri full" data-addons>${T.payExtras(c.options.addons_due)}</button>` : ''}
      ${!CFG.payToDownload && c.status === 'awaiting_payment' && CFG.checkout && !c.agency_id ? `<button class="btn pri full" data-payall>${T.payThis(Levels.quote(this.cars, 1).total)}</button>` : ''}
      ${c.status === 'awaiting_payment' && !c.paid && !(CFG.checkout && !c.agency_id) ? (CFG.levels && me.plan !== 'monthly' ? Levels.payButton(c, this.cars) : CFG.stripe ? `<a class="btn pri full" href="${this.payUrl(c)}">${T.pay}</a>` : `<div class="msg ok" style="margin:0">${T.noPayLink}</div>`) : ''}
      ${c.status === 'ready' && (!CFG.payToDownload || c.paid || c.agency_id) ? `<button class="btn ok full" data-zip>${ICON.dl} ${T.download}</button>` : ''}
      ${tools(c) ? `<div class="cartools">${tools(c)}</div>` : ''}
      </div></article>`;
    }).join('') + archBtn;
    for (const c of list) {
      const card = el.querySelector(`[data-id="${c.id}"]`);
      const base = `clients/${c.client_id}/${c.id}`;
      const locked = CFG.payToDownload && !c.paid && !c.agency_id;
      const outs = c.status === 'ready' && !locked ? await listFiles(base + '/out') : [];
      const ins = await listFiles(base + '/in');
      const prev = (c.status === 'awaiting_payment' || locked) ? await listFiles(base + '/preview') : [];
      const cover = (await signed([(prev[0] || outs[0] || ins[0])].filter(Boolean)))[0];
      if (cover) card.querySelector('[data-cover]').style.backgroundImage = `url("${cover}")`;
      if (prev.length && T.previewBadge) { const ph = card.querySelector('[data-cover]'); ph.insertAdjacentHTML('beforeend', `<span class="prevtag">${T.previewBadge}</span>`); ph.dataset.zoom = cover; ph.style.cursor = 'zoom-in'; card.querySelector('.bd').insertAdjacentHTML('afterbegin', `<div class="prevnote">${c.status === 'ready' ? T.previewReadyNote : T.previewNote}</div>`); }
      if (c.agency_id && Team.space && Team.owner() && c.client_id !== session.user.id) card.querySelector('h3').insertAdjacentHTML('afterend', `<div class="small">${esc(Team.memberName(c.client_id))}</div>`);
      if (outs.length) { const u = await signed(outs); card.querySelector('[data-out]').innerHTML = u.slice(0, 8).map(x => `<img src="${x}" data-zoom alt="">`).join(''); }
      else if (locked && prev.length > 1) { const u = await signed(prev); card.querySelector('[data-out]').innerHTML = u.slice(0, 8).map(x => `<img src="${x}" data-zoom alt="">`).join(''); }
      const z = card.querySelector('[data-zip]'); if (z) z.onclick = () => zipDownload(outs, c.title, z);
    }
  },
  afterRender() {
    Drop.bind(); $$('[data-payall]').forEach(b => b.onclick = () => Pay.all(b)); $$('[data-addons]').forEach(b => b.onclick = () => Pay.addons(b));
    $$('[data-cancel]').forEach(b => b.onclick = async () => {
      const c = this.cars.find(x => x.id === b.dataset.cancel); if (!c || !confirm(T.cancelQ(c.title))) return;
      b.disabled = true; const { error } = await sb.rpc('aspeto_cancel_job', { p_id: c.id });
      if (error) { toast(/already_started/.test(error.message) ? T.cancelLate : /already_paid/.test(error.message) ? T.cancelPaid : T.dlFail); b.disabled = false; return; }
      toast(T.cancelled); this.load();
    });
    $$('[data-arch]').forEach(b => b.onclick = async () => {
      b.disabled = true; const { error } = await sb.rpc('aspeto_archive_job', { p_id: b.dataset.arch, p_on: !!b.dataset.on });
      if (error) { toast(T.dlFail); b.disabled = false; return; } toast(b.dataset.on ? T.archived : T.unarchived); this.load();
    });
    $$('[data-showarch]').forEach(b => b.onclick = () => { this.showArch = !this.showArch; this.render(); });
  },
  payUrl(c, link) {
    const s = link || CFG.stripe; if (!s) return '#';
    return s + (s.includes('?') ? '&' : '?') + 'prefilled_email=' + encodeURIComponent(session.user.email) + '&client_reference_id=' + c.id;
  },
};

/* loyalty levels: the more jobs a client pays for in the window, the less each one costs */
const Levels = {
  paid(cars) {
    const since = Date.now() - (CFG.windowDays || 90) * 864e5;
    return cars.filter(c => (CFG.payToDownload ? c.paid && !(c.options && c.options.free_credit) : ['received', 'in_studio', 'ready'].includes(c.status)) && new Date(c.submitted_at || c.created_at) >= since)
      .sort((a, b) => new Date(a.submitted_at || a.created_at) - new Date(b.submitted_at || b.created_at));
  },
  at(n) { let l = CFG.levels[0]; for (const x of CFG.levels) if (n >= x.min) l = x; return l; },
  current(cars) { return this.at(this.paid(cars).length); },
  next(cars) { const n = this.paid(cars).length; return CFG.levels.find(x => x.min > n) || null; },
  saved(cars) { return this.paid(cars).reduce((s, c, i) => s + (CFG.levels[0].price - this.at(i).price), 0); },
  monthSpend(cars) {
    const m = new Date(); m.setDate(1); m.setHours(0, 0, 0, 0);
    const all = this.paid(cars); let spend = 0, count = 0;
    all.forEach((c, i) => { if (new Date(c.submitted_at || c.created_at) >= m) { spend += this.at(i).price; count++; } });
    return { spend, count };
  },
  card(cars) {
    const n = this.paid(cars).length, lv = this.at(n), nx = this.next(cars), saved = this.saved(cars), ms = this.monthSpend(cars);
    const idx = CFG.levels.indexOf(lv);
    const pct = nx ? Math.round((n - lv.min) / (nx.min - lv.min) * 100) : 100;
    let nudge = '';
    if (CFG.monthly && ms.spend >= CFG.monthly.trigger) {
      const big = ms.count > CFG.monthly.quota && CFG.agency;
      const plan = big ? CFG.agency : CFG.monthly;
      if (ms.spend > plan.price) nudge = `<div class="lv-nudge hot"><div>${T.nudge(ms.spend, ms.count, plan)}</div>${big ? `<a class="btn pri sm" href="${plan.href}">${T.nudgeBtn(plan)}</a>` : `<button class="btn pri sm" data-consultor>${T.nudgeBtn(plan)}</button>`}</div>`;
    }
    if (!nudge && CFG.plans) nudge = Plans.card('consultor');
    else if (!nudge && CFG.monthly && T.offerConsultor) nudge = `<div class="lv-nudge"><div>${T.offerConsultor(CFG.monthly)}</div><button class="btn pri sm" data-consultor>${T.nudgeBtn(CFG.monthly)}</button></div>`;
    return `<div class="lv"><div class="lv-line"><span class="lv-badge lv-${idx}">${lv.icon || '★'} ${lv.name} · €${lv.price}</span>
      <div class="lv-mid"><div class="lv-bar"><i style="width:${pct}%"></i></div><span class="small">${nx ? T.toNext(nx.min - n, nx) : T.maxLevel}</span></div>
      <div class="lv-saved"><b>€${saved}</b><span>${T.savedLabel}</span></div></div>${nudge}</div>`;
  },
  celebrate(cars) {
    const idx = CFG.levels.indexOf(this.current(cars)); let seen = 0;
    try { seen = +localStorage.getItem('lv_' + (session && session.user.id)) || 0; } catch (e) {}
    if (idx > seen) {
      const lv = CFG.levels[idx]; const d = document.createElement('div'); d.className = 'confetti';
      d.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 2.8) % 100}%;animation-delay:${(i % 9) * .07}s;background:${['#FFEFB3', '#0F9D58', '#02332C', '#E0565B'][i % 4]}"></i>`).join('') + `<div class="cf-card">${lv.icon || '★'}<b>${T.unlocked(lv)}</b><span>${T.yourPrice(lv.price)}</span></div>`;
      d.onclick = () => d.remove(); document.body.append(d); setTimeout(() => d.remove(), 4200);
    }
    try { localStorage.setItem('lv_' + (session && session.user.id), idx); } catch (e) {}
  },
  askLink(c, lv) { return `https://wa.me/${CFG.wa}?text=${encodeURIComponent(T.askLinkMsg(c, lv))}`; },
  payButton(c, cars) {
    const lv = this.current(cars);
    return lv.link ? `<a class="btn pri full" href="${Client.payUrl(c, lv.link)}">${T.payLevel(lv.price)}</a>` : `<a class="btn pri full" target="_blank" rel="noopener" href="${this.askLink(c, lv)}">${T.askLink(lv.price)}</a>`;
  },
};

/* price quote for n more jobs at the client's level (the server works out the real price) */
Levels.quote = function (cars, n) {
  const start = this.paid(cars).length; let total = 0; const per = [];
  for (let i = 0; i < n; i++) { const p = this.at(start + i).price; total += p; per.push(p); }
  return { total, per, level: this.at(start), full: n * CFG.levels[0].price };
};

/* pay every unpaid property in one checkout */
const Pay = {
  async all(btn) {
    const old = btn.innerHTML; btn.disabled = true; btn.textContent = T.preparing;
    try {
      const { data, error } = await sb.functions.invoke(CFG.checkoutFn || 'aspeto-checkout', { body: { action: 'pay' } });
      if (error || !data || !data.url) throw new Error((data && data.error) || 'x');
      location.href = data.url; return;
    } catch (e) {
      const unpaid = Client.cars.filter(c => CFG.payToDownload ? (!c.paid && !c.agency_id && c.status !== 'uploading') : c.status === 'awaiting_payment');
      if (unpaid[0]) { const lv = Levels.current(Client.cars); location.href = lv.link ? Client.payUrl(unpaid[0], lv.link) : Levels.askLink(unpaid[0], lv); return; }
      toast(T.dlFail);
    }
    btn.disabled = false; btn.innerHTML = old;
  },
  async consultor(btn) { return this.plan(btn, 'consultor', 'month'); },
  async go(btn, body) {
    const old = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.textContent = T.preparing; }
    try {
      const { data, error } = await sb.functions.invoke(CFG.checkoutFn || 'aspeto-checkout', { body });
      let d = data; if (error && error.context) { try { d = await error.context.json(); } catch (x) {} }
      if (d && d.url) { location.href = d.url; return true; }
      if (d && d.error === 'no_agency') { toast(T.needAgency || T.dlFail); }
      else toast(T.payFail || T.dlFail);
    } catch (e) { toast(T.payFail || T.dlFail); }
    if (btn) { btn.disabled = false; btn.innerHTML = old; }
    return false;
  },
  async plan(btn, plan, interval, agency) {
    const pl = (CFG.plans || []).find(x => x.id === plan);
    if (pl && pl.agency && !agency && CFG.team) {
      let a = Team.agencies.find(x => Team.owner(x.id));
      if (!a) { await Team.create(); a = Team.agencies.find(x => Team.owner(x.id)); }
      if (!a) return false; agency = a.id;
    }
    return this.go(btn, { action: 'plan', plan, interval, agency });
  },
  async addons(btn) { return this.go(btn, { action: 'addons' }); },
};

/* plan picker (Consultor / Agência / Pro, monthly or yearly) and a plan chosen on the website before signing up */
const Plans = {
  interval: 'month',
  card(kind, agency) {
    const list = (CFG.plans || []).filter(p => kind === 'agency' ? p.agency : !p.agency);
    const y = this.interval === 'year';
    return `<div class="plans"><div class="plans-top"><b>${kind === 'agency' ? T.plansAgencyH : T.plansConsultorH}</b>
      <div class="cyc" role="group"><button type="button" class="${y ? '' : 'on'}" data-cyc="month">${T.monthly}</button><button type="button" class="${y ? 'on' : ''}" data-cyc="year">${T.yearly} <span>${T.twoFree}</span></button></div></div>
      <div class="plans-row">${list.map(p => `<div class="pc${p.best ? ' best' : ''}">${p.best ? `<span class="tag">${T.recommended}</span>` : ''}<b>${p.name}</b>
        <div class="pr">€${String(y ? p.year : p.month).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}<small>${y ? T.perYear : T.perMonth}</small></div>
        <div class="small">${T.planLine(p.quota, y ? Math.round(p.year / 12 / p.quota * 100) / 100 : Math.round(p.month / p.quota * 100) / 100)}</div>
        <button class="btn pri full" data-plan="${p.id}" data-agency="${agency || ''}">${T.choose(p.name)}</button></div>`).join('')}</div>
      ${kind === 'agency' && CFG.meetLink ? `<p class="small" style="margin:10px 0 0">${T.meetQ} <a href="${CFG.meetLink}">${T.meetA}</a></p>` : ''}</div>`;
  },
  bind(root = document) {
    $$('[data-cyc]', root).forEach(b => b.onclick = () => { this.interval = b.dataset.cyc; Client.plan(); });
    $$('[data-plan]', root).forEach(b => b.onclick = () => Pay.plan(b, b.dataset.plan, this.interval, b.dataset.agency || undefined));
  },
  async pending() {
    let want = null; try { want = JSON.parse(localStorage.getItem('aspeto_plan') || 'null'); localStorage.removeItem('aspeto_plan'); } catch (e) {}
    if (!want || !(CFG.plans || []).some(p => p.id === want.plan)) return;
    const p = CFG.plans.find(x => x.id === want.plan);
    let agency;
    if (p.agency) {
      const own = Team.agencies.filter(a => Team.owner(a.id));
      if (!own.length) { await Team.create(); await Team.refresh(); }
      const a = Team.agencies.find(x => Team.owner(x.id)); if (!a) return; agency = a.id;
    }
    toast(T.toCheckout); await Pay.plan(null, want.plan, want.interval === 'year' ? 'year' : 'month', agency);
  },
};

/* monthly plans: properties ("slots") per calendar month, extra slots bought for the month, unused ones carried over */
const Slots = {
  async load(agency) { const { data, error } = await sb.rpc('aspeto_my_slots', { p_agency: agency || null }); return error ? null : data; },
  month(m, offset = 0) { const d = new Date(m + 'T12:00:00'); d.setMonth(d.getMonth() + offset); const s = d.toLocaleDateString(T.locale || 'pt-PT', { month: 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); },
  inner(s, o) {
    const pct = s.total ? Math.min(100, s.used / s.total * 100) : 100;
    const chips = [`<span>${T.slBase(s.base)}</span>`];
    if (s.rollover) chips.push(`<span class="g">${T.slRoll(s.rollover, this.month(s.month, -1))}</span>`);
    if (s.extra) chips.push(`<span class="g">${T.slExtra(s.extra)}</span>`);
    const buy = o.buy ? `<div class="sl-buy${s.left <= 0 ? ' hot' : ''}" id="slbuy"><div><b>${s.left <= 0 ? T.slFullH(this.month(s.month)) : T.slMoreH}</b><span class="small">${T.slMoreP(o.price)}</span></div>
        <div class="sl-act"><div class="step"><button type="button" data-sl="-1" aria-label="-">−</button><input type="number" min="1" max="100" value="${s.left <= 0 ? Math.max(1, Math.min(5, s.base)) : 1}" data-sln><button type="button" data-sl="1" aria-label="+">+</button></div>
        <button class="btn pri sm" data-slbuy>${T.slBuy}</button></div></div>`
      : (s.left <= 0 ? `<div class="sl-buy hot"><div><b>${T.slFullH(this.month(s.month))}</b><span class="small">${T.slAskOwner}</span></div></div>` : '');
    return `<div class="lv-top"><div><span class="lv-badge lv-3">${ICON.check} ${this.month(s.month)} · ${o.plan}</span>
        <p class="lv-price">${T.slUsed(s.used, s.total)}</p></div>
        <div class="lv-saved"><b>${s.left}</b><span>${T.left}</span></div></div>
      <div class="lv-bar"><i style="width:${pct}%"></i></div>
      <div class="sl-chips">${chips.join('')}</div>
      <p class="small sl-note">${T.slNote(s.base, this.month(s.month, 1))}</p>${buy}`;
  },
  bind(agency, price) {
    const n = $('[data-sln]'); if (!n) return;
    const tot = () => { const v = Math.max(1, Math.min(100, Math.floor(+n.value) || 1)); n.value = v; $('[data-slbuy]').textContent = T.slBuyN(v, v * price); };
    $$('[data-sl]').forEach(b => b.onclick = () => { n.value = (+n.value || 1) + +b.dataset.sl; tot(); });
    n.oninput = tot; tot();
    $('[data-slbuy]').onclick = e => this.buy(e.currentTarget, +n.value, agency, price);
  },
  async buy(btn, n, agency, price) {
    btn.disabled = true; const old = btn.textContent; btn.textContent = T.preparing;
    try {
      const { data } = await sb.functions.invoke(CFG.checkoutFn || 'aspeto-checkout', { body: { action: 'slots', n, agency } });
      if (data && data.url) { location.href = data.url; return; } throw 0;
    } catch (e) {
      const m = this.month(Client.slots.month);
      location.href = `https://wa.me/${CFG.wa}?text=${encodeURIComponent(T.slWa(n, m, n * price, agency ? (Team.agencies.find(x => x.id === agency) || {}).name : ''))}`;
    }
    btn.disabled = false; btn.textContent = old;
  },
  full() { toast(T.slFullToast(this.month(Client.slots.month))); const b = $('#slbuy'); if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 1600); } },
  newMonth(key, s) {
    let last = null; try { last = localStorage.getItem('slm_' + key); localStorage.setItem('slm_' + key, s.month); } catch (e) {}
    if (last && last !== s.month) setTimeout(() => toast(T.slNewMonth(this.month(s.month), s.total, s.rollover)), 600);
  },
};

/* drag and drop: drop the photos of one property anywhere in the zone */
const Drop = {
  bind() {
    $$('[data-drop]').forEach(z => {
      if (z._b) return; z._b = true;
      const inp = z.querySelector('[data-dropinput]');
      const go = files => { const imgs = [...files].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)); if (!imgs.length) return; Sheet.open(); Sheet.add(imgs); const t = $('#ncForm').elements.car; if (!t.value) t.value = T.autoTitle(Client.cars.length + 1); t.focus(); t.select(); };
      inp.onchange = () => { go(inp.files); inp.value = ''; };
      z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
      z.addEventListener('dragleave', () => z.classList.remove('over'));
      z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('over'); go(e.dataTransfer.files); });
    });
  },
};

/* team spaces (agencies) */
const Team = {
  agencies: [], members: [], space: null,
  async boot() {
    let invite = null, ex = {}; try { invite = localStorage.getItem('aspeto_invite'); ex = JSON.parse(localStorage.getItem('glossd_signup') || '{}'); } catch (e) {}
    if (invite) { const { data, error } = await sb.rpc('aspeto_join_agency', { p_code: invite, p_brand: BRAND }); try { localStorage.removeItem('aspeto_invite'); } catch (e) {} if (!error && data) { toast(T.joined(data.name)); this.space = data.id; } else toast(T.badInvite); }
    if (ex.who === 'director' && ex.agency && !ex.agencyDone) { const { data } = await sb.rpc('aspeto_create_agency', { p_name: ex.agency, p_brand: BRAND }); ex.agencyDone = true; try { localStorage.setItem('glossd_signup', JSON.stringify(ex)); } catch (e) {} if (data) this.space = data.id; }
    await this.refresh();
    if (!this.space) { let last = null; try { last = localStorage.getItem('aspeto_space'); } catch (e) {} if (last && this.agencies.some(a => a.id === last)) this.space = last; }
  },
  async refresh() {
    const [{ data: ag }, { data: mem }] = await Promise.all([sb.from('aspeto_agencies').select('*').eq('brand', BRAND), sb.from('aspeto_agency_members').select('*')]);
    this.agencies = ag || []; this.members = mem || [];
    if (this.agencies.length) { const ids = [...new Set(this.members.map(m => m.user_id))]; const { data: cl } = await sb.from('glossd_clients').select('id,name,email').in('id', ids); this.people = Object.fromEntries((cl || []).map(c => [c.id, c])); }
  },
  owner(id = this.space) { return this.members.some(m => m.agency_id === id && m.user_id === session.user.id && m.role === 'owner'); },
  memberName(uid) { const c = (this.people || {})[uid]; return c ? (c.name || c.email) : T.consultant; },
  tabs() {
    let el = $('#spaces'); if (!el) { el = document.createElement('div'); el.id = 'spaces'; el.className = 'spaces'; $('#plan').before(el); }
    if (!this.agencies.length) { el.innerHTML = `<button class="sp-add" data-newagency>${T.createTeam}</button>`; }
    else el.innerHTML = `<button class="${!this.space ? 'on' : ''}" data-space="">${T.mySpace}</button>` + this.agencies.map(a => `<button class="${this.space === a.id ? 'on' : ''}" data-space="${a.id}">${ICON.check} ${esc(a.name)}</button>`).join('');
    $$('[data-space]', el).forEach(b => b.onclick = () => { this.space = b.dataset.space || null; try { localStorage.setItem('aspeto_space', this.space || ''); } catch (e) {} Client.load(); });
    const na = el.querySelector('[data-newagency]'); if (na) na.onclick = () => this.create();
  },
  async create() {
    const name = prompt(T.agencyNameQ); if (!name || !name.trim()) return;
    const { data, error } = await sb.rpc('aspeto_create_agency', { p_name: name.trim(), p_brand: BRAND });
    if (error) { toast(T.dlFail); return; }
    this.space = data.id; await this.refresh(); Client.load();
  },
  card(cars) {
    const a = this.agencies.find(x => x.id === this.space); if (!a) return '';
    const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    const used = cars.filter(c => c.submitted_at && new Date(c.submitted_at) >= month).length;
    const mem = this.members.filter(m => m.agency_id === a.id);
    const link = `${location.origin}${location.pathname}?convite=${a.invite_code}`;
    const sl = Client.slots && Client.slots.active ? Client.slots : null;
    if (sl) Slots.newMonth(a.id, sl);
    if (!this.owner() && sl) return `<div class="team">${Slots.inner(sl, { plan: esc(a.name), buy: false })}</div>`;
    if (!this.owner()) return `<div class="team"><div><span class="lv-badge lv-3">${ICON.check} ${esc(a.name)}</span><p class="lv-price">${a.plan === 'monthly' ? T.memberPaid : T.memberNoPlan}</p></div></div>`;
    const per = mem.map(m => `<li><span>${esc(this.memberName(m.user_id))}${m.role === 'owner' ? ' · ' + T.director : ''}</span><b>${cars.filter(c => c.client_id === m.user_id && c.submitted_at && new Date(c.submitted_at) >= month).length}</b></li>`).join('');
    return `<div class="team">${sl ? Slots.inner(sl, { plan: esc(a.name), buy: true, price: a.extra_price || 29 }) : `<div class="lv-top"><div><span class="lv-badge lv-3">${ICON.check} ${esc(a.name)}</span>
      <p class="lv-price">${a.plan === 'monthly' ? T.teamPlan(used, a.quota) : T.teamNoPlan}</p></div>
      ${a.plan === 'monthly' ? `<div class="lv-saved"><b>${Math.max(0, a.quota - used)}</b><span>${T.left}</span></div>` : (CFG.plans ? '' : `<a class="btn pri sm" href="${CFG.agencyPage}#form">${T.activate}</a>`)}</div>
      ${a.plan === 'monthly' ? `<div class="lv-bar"><i style="width:${Math.min(100, used / a.quota * 100)}%"></i></div>` : ''}`}
      ${a.plan !== 'monthly' && CFG.plans ? Plans.card('agency', a.id) : ''}
      <div class="invite"><div><b>${T.inviteH}</b><span class="small">${T.inviteP}</span></div><div class="copy"><input readonly value="${esc(link)}"><button class="btn sec sm" data-copy="${esc(link)}">${T.copy}</button><a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(T.inviteMsg(a.name, link))}">WhatsApp</a></div></div>
      <ul class="usage"><li class="h"><span>${T.team} (${mem.length})</span><b>${T.thisMonth}</b></li>${per}</ul></div>`;
  },
  extras() {
    const link = `${location.origin}${location.pathname}?ref=${me.ref_code || ''}`;
    return `${me.credits > 0 ? `<div class="credit">${T.credits(me.credits)}</div>` : ''}
      ${CFG.referral === false ? '' : `<div class="invite ref"><div><b>${T.refH}</b><span class="small">${T.refP}</span></div><div class="copy"><input readonly value="${esc(link)}"><button class="btn sec sm" data-copy="${esc(link)}">${T.copy}</button><a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(T.refMsg(link))}">WhatsApp</a></div></div>`}
      ${this.agencies.length ? '' : `<p class="small teamhint">${T.teamHint} <a href="#" data-newagency2>${T.createTeam}</a></p>`}`;
  },
  bindCard() {
    $$('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast(T.copied); } catch (e) { b.previousElementSibling.select(); } });
    const c2 = $('[data-newagency2]'); if (c2) c2.onclick = e => { e.preventDefault(); this.create(); };
    $$('[data-consultor]').forEach(b => b.onclick = () => Pay.consultor(b));
  },
};

/* new car sheet */
const Sheet = {
  files: [], packs: 0,
  limit() { return MAXP + (CFG.photoPack ? (CFG.photoPack.n || 10) * this.packs : 0); },
  packLine() {
    if (!CFG.photoPack) return;
    let el = $('#ncPack'); if (!el) { $('#ncCount').insertAdjacentHTML('afterend', '<span id="ncPack" class="packline"></span>'); el = $('#ncPack'); }
    const pr = CFG.photoPack.price;
    el.innerHTML = this.packs
      ? `<span class="pk-on">${T.packOn(this.packs, this.packs * pr)}</span> · <button type="button" class="linkbtn" data-pk="-1">${T.packRemove}</button>${this.packs < 5 ? ` · <button type="button" class="linkbtn" data-pk="1">${T.packMore(pr)}</button>` : ''}`
      : `<button type="button" class="linkbtn" data-pk="1">${T.packOff(pr)}</button>`;
    $$('[data-pk]', el).forEach(b => b.onclick = () => {
      const d = +b.dataset.pk;
      if (d < 0 && this.files.length > this.limit() - (CFG.photoPack.n || 10)) { toast(T.packKeep); return; }
      this.packs = Math.max(0, Math.min(5, this.packs + d)); this.draw();
    });
  },
  open() {
    if (Client.slots && Client.slots.active && Client.slots.left <= 0) { Slots.full(); return; }
    if (CFG.payToDownload && !(CFG.team && Team.space) && me && me.plan !== 'monthly' && !(me.credits > 0) && Client.personal && Client.personal.filter(c => !c.paid && c.status !== 'uploading').length >= 2) { toast(T.unpaidLimit); const b = $('[data-payall]'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    this.files = []; this.packs = 0; const sh = $('#sheet');
    $('#ncForm').reset(); $('#ncForm').classList.remove('hide'); $('#ncDone').classList.add('hide'); $('#ncProg').classList.add('hide');
    this.draw(); sh.classList.add('open'); document.body.style.overflow = 'hidden';
  },
  close() { $('#sheet').classList.remove('open'); document.body.style.overflow = ''; },
  draw() {
    const compact = CFG.compactSheet && !matchMedia('(pointer: coarse)').matches;
    $('#sheet').classList.toggle('compact', !!compact);
    if (compact) {
      const slots = $('#slots');
      slots.innerHTML = this.files.map((f, i) => `<div class="slot has"><img src="${f.url}" alt=""><button type="button" class="rm" data-rm="${i}">×</button></div>`).join('') +
        `<label class="slot addmore">${ICON.plus}<b>${this.files.length ? T.addMore : T.addPhotos}</b><input type="file" accept="image/*" multiple></label>`;
      $('.addmore input', slots).onchange = e => { this.add([...e.target.files]); };
      $$('[data-rm]', slots).forEach(b => b.onclick = e => { e.preventDefault(); this.files.splice(+b.dataset.rm, 1); this.draw(); });
      $('#ncCount').textContent = T.count(this.files.length, this.limit()); $('#ncSend').disabled = !this.files.length; this.packLine();
      return;
    }
    const slots = $('#slots'); const named = SHOTS.map((s, i) => this.files.find(f => f.slot === i));
    const extras = this.files.filter(f => f.slot == null);
    slots.innerHTML = SHOTS.map((s, i) => { const f = named[i];
      return `<label class="slot ${f ? 'has' : ''}" data-slot="${i}">${f ? `<img src="${f.url}" alt=""><span class="ok">${esc(s)}</span><button type="button" class="rm" data-rm="${this.files.indexOf(f)}">×</button>` : `${ICON.cam}<b>${s}</b>`}<input type="file" accept="image/*" capture="environment"></label>`; }).join('') +
      extras.map(f => `<div class="slot has"><img src="${f.url}" alt=""><button type="button" class="rm" data-rm="${this.files.indexOf(f)}">×</button></div>`).join('');
    $$('.slot input', slots).forEach(inp => inp.onchange = () => { const fl = inp.files[0]; if (fl) this.add([fl], +inp.closest('.slot').dataset.slot); });
    $$('[data-rm]', slots).forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); this.files.splice(+b.dataset.rm, 1); this.draw(); });
    $('#ncCount').textContent = T.count(this.files.length, this.limit());
    $('#ncSend').disabled = !this.files.length; this.packLine();
  },
  add(list, slot) {
    for (const fl of list) {
      if (!/^image\//.test(fl.type) && !/\.(heic|heif)$/i.test(fl.name)) continue;
      if (slot != null) this.files = this.files.filter(f => f.slot !== slot);
      if (this.files.length >= this.limit()) {
        toast(CFG.photoPack && this.packs < 5 ? T.packHint(this.limit(), CFG.photoPack.price) : T.maxMsg(this.limit())); break;
      }
      this.files.push({ file: fl, url: URL.createObjectURL(fl), slot: slot ?? null }); slot = null;
    }
    this.draw();
  },
  async send(e) {
    e.preventDefault(); const f = e.target;
    const title = f.elements.car.value.trim(); if (!title) { f.elements.car.focus(); return; }
    if (!this.files.length) return;
    $('#ncSend').disabled = true; $('#ncProg').classList.remove('hide');
    const bar = $('#ncProg i'), lab = $('#ncProgT');
    const { data: car, error } = await sb.from('glossd_cars').insert({ title, brand: BRAND, ...(CFG.team && Team.space ? { agency_id: Team.space } : {}), notes: f.notes.value.trim() || null, plate: f.plate ? f.plate.value : 'keep', options: Object.assign(CFG.options ? CFG.options(f) : {}, CFG.photoPack && this.packs ? { extra_photos: this.packs } : {}), status: 'uploading' }).select().single();
    if (error) { toast(T.createFail); $('#ncSend').disabled = false; return; }
    const order = [...this.files].sort((a, b) => (a.slot ?? 99) - (b.slot ?? 99));
    let ok = 0;
    for (const [i, it] of order.entries()) {
      lab.textContent = T.uploading(i + 1, order.length);
      const blob = await shrink(it.file);
      const name = String(i + 1).padStart(2, '0') + '-' + (it.slot != null ? SHOTS[it.slot].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') : 'extra') + '.jpg';
      const { error: ue } = await sb.storage.from(B).upload(`clients/${session.user.id}/${car.id}/in/${name}`, blob, { contentType: 'image/jpeg', upsert: true });
      if (!ue) ok++;
      bar.style.width = ((i + 1) / order.length * 100) + '%';
    }
    if (!ok) { toast(T.upFail); $('#ncSend').disabled = false; return; }
    const { data: upd, error: ue2 } = await sb.from('glossd_cars').update({ photos_in: ok, status: 'received' }).eq('id', car.id).select().single();
    if (ue2) { if (/no_slots/.test(ue2.message)) { Sheet.close(); await Client.load(); Slots.full(); $('#ncSend').disabled = false; return; } toast(/unpaid_limit/.test(ue2.message) ? T.unpaidLimit : T.upFail); $('#ncSend').disabled = false; Client.load(); return; }
    f.classList.add('hide'); $('#ncDone').classList.remove('hide');
    const pay = upd && upd.status === 'awaiting_payment';
    $('#ncDoneT').textContent = T.doneT(pay);
    $('#ncDoneP').textContent = T.doneP(pay, ok, fmt(due(upd || car)));
    if (pay && upd.paid && T.payExtras) { $('#ncDoneT').textContent = T.extrasDoneT; $('#ncDoneP').textContent = T.extrasDoneP; const b = $('#ncPay'); b.classList.remove('hide'); b.textContent = T.payExtras(upd.options.addons_due); b.href = '#'; b.onclick = e => { e.preventDefault(); Pay.addons(b); }; Client.load(); return; }
    $('#ncPay').classList.toggle('hide', !pay || !CFG.stripe);
    if (pay && CFG.stripe) { if (CFG.levels) { const lv = Levels.current(Client.cars); $('#ncPay').textContent = T.payLevel(lv.price); $('#ncPay').href = lv.link ? Client.payUrl(upd, lv.link) : Levels.askLink(upd, lv); } else $('#ncPay').href = Client.payUrl(upd); }
    Client.load();
  },
};
function bindSheet() {
  if (!$('#sheet')) return;
  document.addEventListener('click', e => { if (e.target.closest('[data-new]')) Sheet.open(); });
  $('#sheet .x').onclick = () => Sheet.close();
  $('#ncClose').onclick = () => Sheet.close();
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') Sheet.close(); });
  $('#ncGal').onchange = e => { Sheet.add([...e.target.files]); e.target.value = ''; };
  $('#ncCam').onchange = e => { Sheet.add([...e.target.files]); e.target.value = ''; };
  $('#ncForm').onsubmit = e => Sheet.send(e);
}

/* ---------------- ADMIN ---------------- */
const Admin = {
  cars: [], clients: {}, tab: 'received',
  async load() {
    if (this.editor) {
      const { data: cars } = await sb.from('glossd_cars').select('*').eq('brand', CFG.adminBrand).in('status', ['received', 'in_studio', 'ready']).order('submitted_at', { ascending: true, nullsFirst: false });
      this.cars = cars || []; this.clients = {}; this.clist = []; this.agencies = []; this.agMembers = []; this.agName = {};
      const { data: st } = await sb.rpc('aspeto_editor_styles', { p_ids: this.cars.map(c => c.id) }); this.styles = Object.fromEntries((st || []).map(r => [r.id, r.style]));
      if (this.tab === 'awaiting_payment' || this.tab === 'clients' || this.tab === 'agencies') this.tab = 'received';
      this.tabs(); this.bind(); this.render(); return;
    }
    const [{ data: cars }, { data: cls }] = await Promise.all([
      sb.from('glossd_cars').select('*').neq('status', 'uploading').order('submitted_at', { ascending: true, nullsFirst: false }),
      sb.from('glossd_clients').select('*').order('created_at', { ascending: false })]);
    this.cars = (cars || []).filter(c => !CFG.adminBrand || c.brand === CFG.adminBrand); this.clients = Object.fromEntries((cls || []).map(c => [c.id, c])); this.clist = cls || [];
    const [{ data: ag }, { data: mem }] = await Promise.all([sb.from('aspeto_agencies').select('*').eq('brand', CFG.adminBrand || BRAND).order('created_at', { ascending: false }), sb.from('aspeto_agency_members').select('*')]);
    this.agencies = ag || []; this.agMembers = mem || []; this.agName = Object.fromEntries(this.agencies.map(a => [a.id, a.name]));
    if (CFG.adminBrand && CFG.editors !== false) { const { data: ed } = await sb.from('aspeto_editors').select('*').eq('brand', CFG.adminBrand).order('created_at'); this.editors = ed || []; const { data: st } = await sb.rpc('aspeto_editor_styles', { p_ids: this.cars.map(c => c.id) }); this.styles = Object.fromEntries((st || []).map(r => [r.id, r.style])); }
    this.tabs(); this.bind(); this.render();
  },
  tabs() {
    const n = s => this.cars.filter(c => c.status === s).length;
    const T = this.editor ? [['received', 'New'], ['in_studio', 'In studio'], ['ready', 'Delivered']]
      : [['received', 'New'], ['in_studio', 'In studio'], ['awaiting_payment', 'Awaiting payment'], ['ready', 'Ready'], ['clients', 'Clients'], ['agencies', 'Agencies']].concat(CFG.adminBrand && CFG.editors !== false ? [['editors', 'Editors']] : []);
    $('#adTabs').innerHTML = T.map(([k, l]) => `<button data-t="${k}" class="${this.tab === k ? 'on' : ''}">${l}${k === 'clients' ? `<b>${this.clist.length}</b>` : k === 'agencies' ? `<b>${this.agencies.length}</b>` : k === 'editors' ? `<b>${(this.editors || []).filter(e => e.active).length}</b>` : n(k) ? `<b>${n(k)}</b>` : ''}</button>`).join('');
    $$('#adTabs button').forEach(b => b.onclick = () => { this.tab = b.dataset.t; this.tabs(); this.render(); });
  },
  async render() {
    const el = $('#adList');
    if (this.tab === 'agencies') {
      el.innerHTML = this.agencies.length ? `<table class="cl"><tr><th>Agency</th><th>Director</th><th>Team</th><th>Jobs this month</th><th>Plan</th><th>Style</th></tr>${this.agencies.map(a => { const m = this.agMembers.filter(x => x.agency_id === a.id); const own = this.clients[a.owner] || {}; const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0); const used = this.cars.filter(c => c.agency_id === a.id && c.submitted_at && new Date(c.submitted_at) >= month).length;
        return `<tr><td><b>${esc(a.name)}</b><div class="small">invite: ${esc(a.invite_code)}</div></td><td>${esc(own.name || '')}<div class="small">${esc(own.email || '')}${own.whatsapp ? ' · ' + esc(own.whatsapp) : ''}</div></td><td>${m.length}</td><td>${used}</td><td><select data-agplan="${a.id}"><option value="none" ${a.plan === 'none' ? 'selected' : ''}>No plan</option><option value="monthly" ${a.plan === 'monthly' ? 'selected' : ''}>Monthly plan</option></select> <input type="number" min="1" max="1000" value="${a.quota}" data-agquota="${a.id}" style="width:64px"> /mo${a.plan === 'monthly' ? `<div class="small" data-slinfo="a:${a.id}">…</div><button class="btn sec sm" data-sladd="a:${a.id}">+ extra this month</button>` : ''}<div class="small">Extra €<input type="number" min="1" max="500" value="${a.extra_price || 29}" data-agextra="${a.id}" style="width:52px">/property</div></td><td><textarea data-agstyle="${a.id}" rows="2" maxlength="500" style="width:100%;min-width:160px">${esc(a.style || '')}</textarea></td></tr>`; }).join('')}</table>` : '<div class="empty card"><h2>No agencies yet</h2><p>Directors create one when they sign up.</p></div>';
      $$('[data-agplan]').forEach(x => x.onchange = async () => { const { error } = await sb.from('aspeto_agencies').update({ plan: x.value }).eq('id', x.dataset.agplan); toast(error ? 'Could not save' : 'Agency plan updated'); });
      $$('[data-agextra]').forEach(x => x.onchange = async () => { const { error } = await sb.from('aspeto_agencies').update({ extra_price: +x.value }).eq('id', x.dataset.agextra); toast(error ? 'Could not save' : 'Extra price updated'); });
      AdminSlots.fill();
      $$('[data-agquota]').forEach(x => x.onchange = async () => { const { error } = await sb.from('aspeto_agencies').update({ quota: +x.value }).eq('id', x.dataset.agquota); toast(error ? 'Could not save' : 'Quota updated'); });
      $$('[data-agstyle]').forEach(x => x.onchange = async () => { const { error } = await sb.from('aspeto_agencies').update({ style: x.value.trim() || null }).eq('id', x.dataset.agstyle); toast(error ? 'Could not save' : 'Style saved'); });
      return;
    }
    if (this.tab === 'editors') {
      const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
      const stat = em => { const d = this.cars.filter(c => (c.editor_email || '').toLowerCase() === em.toLowerCase() && c.status === 'ready' && c.ready_at && new Date(c.ready_at) >= m0);
        const hrs = d.filter(c => c.started_at).map(c => (new Date(c.ready_at) - new Date(c.submitted_at || c.started_at)) / 3600e3);
        return { n: d.length, photos: d.reduce((t, c) => t + (c.photos_out || 0), 0), avg: hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null,
          open: this.cars.filter(c => (c.editor_email || '').toLowerCase() === em.toLowerCase() && c.status === 'in_studio').length }; };
      el.innerHTML = `<div class="card" style="padding:18px;margin-bottom:14px"><b>Add an editor</b><p class="small" style="margin:4px 0 10px">They create an account on this page with this email. They see the queue, the photos and the style notes, upload the edited photos and mark them ready. They never see client contacts, payments or plans.</p>
        <form id="edAdd" style="display:flex;gap:8px;flex-wrap:wrap"><input name="name" placeholder="Name" maxlength="60" style="flex:1;min-width:140px"><input name="email" type="email" required placeholder="Email" maxlength="120" style="flex:2;min-width:200px"><button class="btn pri sm">Add editor</button></form></div>
        ${(this.editors || []).length ? `<table class="cl"><tr><th>Editor</th><th>Delivered this month</th><th>Photos</th><th>Avg. hours to deliver</th><th>In studio now</th><th>Access</th></tr>${this.editors.map(e => { const s = stat(e.email);
          return `<tr><td><b>${esc(e.name || '—')}</b><div class="small">${esc(e.email)}</div></td><td>${s.n}</td><td>${s.photos}</td><td>${s.avg == null ? '—' : s.avg + ' h'}</td><td>${s.open}</td>
          <td><label class="small"><input type="checkbox" data-edon="${esc(e.email)}" ${e.active ? 'checked' : ''}> active</label></td></tr>`; }).join('')}</table>` : '<div class="empty card"><h2>No editors yet</h2><p>Add the first one above.</p></div>'}`;
      $('#edAdd').onsubmit = async ev => { ev.preventDefault(); const f = ev.target; const email = f.email.value.trim().toLowerCase();
        const { error } = await sb.from('aspeto_editors').upsert({ email, brand: CFG.adminBrand, name: f.name.value.trim() || null, active: true }); toast(error ? 'Could not add' : 'Editor added'); if (!error) this.load(); };
      $$('[data-edon]').forEach(x => x.onchange = async () => { const { error } = await sb.from('aspeto_editors').update({ active: x.checked }).eq('email', x.dataset.edon).eq('brand', CFG.adminBrand); toast(error ? 'Could not save' : x.checked ? 'Access on' : 'Access off'); });
      return;
    }
    if (this.tab === 'clients') {
      const groups = {}; this.clist.filter(c => c.company && c.plan !== 'monthly').forEach(c => { const k = c.company.trim().toLowerCase(); (groups[k] = groups[k] || []).push(c); });
      const hot = Object.values(groups).filter(g => g.length >= 3);
      const alert = hot.length ? `<div class="note" style="margin-bottom:12px;background:#FFF4DE;border-color:#F1DE9B"><b>Go to the director:</b> ${hot.map(g => `${esc(g[0].company)} has ${g.length} consultants paying separately`).join(' · ')}</div>` : '';
      el.innerHTML = alert + `<table class="cl"><tr><th>Client</th><th>Contact</th><th>Jobs</th><th>Plan</th><th>Style</th></tr>${this.clist.map(c => `<tr><td><b>${esc(c.company || c.name || '—')}</b><div class="small">${esc(c.name || '')}${c.credits ? ` · ${c.credits} free` : ''}${c.referred_by ? ' · referred' : ''}</div></td><td>${esc(c.email)}<div class="small">${esc(c.whatsapp || '')}</div></td><td>${this.cars.filter(x => x.client_id === c.id).length}</td><td><select data-plan="${c.id}"><option value="pack" ${c.plan === 'pack' ? 'selected' : ''}>Pay per job</option><option value="monthly" ${c.plan === 'monthly' ? 'selected' : ''}>Monthly plan</option></select> <input type="number" min="1" max="1000" value="${c.quota || 20}" data-quota="${c.id}" style="width:64px" title="Jobs per month"> /mo${CFG.adminBrand && c.plan === 'monthly' ? `<div class="small" data-slinfo="c:${c.id}">…</div><button class="btn sec sm" data-sladd="c:${c.id}">+ extra this month</button>` : ''}</td><td><textarea data-style="${c.id}" rows="2" maxlength="500" placeholder="Saved style: tone, sky, logo…" style="width:100%;min-width:180px">${esc(c.style || '')}</textarea></td></tr>`).join('')}</table>`;
      $$('[data-plan]').forEach(s => s.onchange = async () => { const { error } = await sb.from('glossd_clients').update({ plan: s.value }).eq('id', s.dataset.plan); toast(error ? 'Could not save' : 'Plan updated'); });
      AdminSlots.fill();
      $$('[data-quota]').forEach(s => s.onchange = async () => { const { error } = await sb.from('glossd_clients').update({ quota: +s.value }).eq('id', s.dataset.quota); toast(error ? 'Could not save' : 'Monthly jobs updated'); });
      $$('[data-style]').forEach(s => s.onchange = async () => { const { error } = await sb.from('glossd_clients').update({ style: s.value.trim() || null }).eq('id', s.dataset.style); toast(error ? 'Could not save' : 'Style saved'); });
      return;
    }
    const list = this.cars.filter(c => c.status === this.tab);
    if (this.tab === 'ready') list.reverse();
    if (!list.length) { el.innerHTML = '<div class="empty card"><h2>Nothing here</h2><p>All clear.</p></div>'; return; }
    el.innerHTML = list.map(c => { const cl = this.clients[c.client_id] || {}; const d = due(c), left = (d - Date.now()) / 3600e3;
      return `<article class="card ad-car" data-id="${c.id}"><div class="h"><div><h3>${c.brand === 'aspeto' ? '<span class="due" style="background:#E4EFE9;color:#02332C;margin-right:8px">Aspeto</span>' : ''}${esc(c.title)}</h3><div class="cl">${c.agency_id ? `<b>${esc(this.agName[c.agency_id] || 'Agency')}</b> · ` : ''}${esc(cl.company || cl.name || cl.email || '')} · ${esc(cl.email || '')}${cl.whatsapp ? ' · ' + esc(cl.whatsapp) : ''} · ${c.agency_id ? 'Agency plan' : cl.plan === 'monthly' ? 'Monthly plan' : c.options && c.options.free_credit ? 'Free credit' : 'Pay per job'}</div></div>
      ${c.status === 'ready' ? `<span class="due" style="background:#E7F6EE;color:#0B6B3D">Delivered ${fmt(c.ready_at)}</span>` : c.status === 'awaiting_payment' ? '<span class="due" style="background:#FFF4DE;color:#8A5A00">Check Stripe for payment</span>' : `<span class="due ${left < 6 ? 'late' : ''}">${left > 0 ? 'Due in ' + Math.floor(left) + 'h' : 'Late by ' + Math.ceil(-left) + 'h'} · ${fmt(d)}</span>`}</div>
      <div class="small">${c.brand === 'aspeto' ? `Services: <b>${esc((c.options.services || []).join(', ') || 'enhance')}</b> · Type: <b>${esc(c.options.kind || '-')}</b>${c.options.extra_photos ? ` · <b>+${c.options.extra_photos * 10} extra photos</b>${c.options.addons_paid || !c.paid ? '' : ' (waiting for payment)'}` : ''}` : `Plate: <b>${{ keep: 'keep as is', blur: 'blur it', logo: 'dealer logo on plate' }[c.plate]}</b>${c.options && c.options.extra_photos ? ` · <b>+${c.options.extra_photos * 8} extra photos</b>${c.options.addons_paid || !c.paid ? '' : ' (waiting for payment)'}` : ''}`} · ${c.photos_in} photos in · ${c.photos_out} studio photos out</div>
      ${c.notes ? `<div class="note">${esc(c.notes)}</div>` : ''}
      ${(this.styles && this.styles[c.id]) || cl.style ? `<div class="note" style="background:#EEF6F2;border-color:#CFE3DA"><b>Style:</b> ${esc((this.styles && this.styles[c.id]) || cl.style)}</div>` : ''}
      ${c.editor_email && !this.editor ? `<div class="small">Editor: <b>${esc(c.editor_email)}</b></div>` : ''}
      ${SEE(c) && c.status !== 'ready' ? `<div class="qa"><div class="lbl">Quality check before delivery</div>${(c.brand === 'glossd' ? QA_G : QA).map((q, i) => `<label><input type="checkbox" data-qa="${i}"> ${q}</label>`).join('')}</div>` : ''}
      <div class="lbl">Client photos</div><div class="grid" data-in></div>
      <div class="lbl">Studio photos</div><div class="grid" data-out><span class="small">None yet</span></div>
      <div class="acts">
        <button class="btn sec sm" data-dlin>${ICON.dl} Download originals</button>
        <label class="btn pri sm">${ICON.plus} Upload ${c.brand === 'aspeto' ? 'edited' : 'studio'} photos<input type="file" accept="image/*" multiple hidden data-upload></label>
        ${c.brand === 'aspeto' ? `<label class="btn sec sm" title="Adds a small 'Decoração virtual' label to the photos you upload next"><input type="checkbox" data-vlabel style="accent-color:#02332C"> Label as virtual staging</label>` : ''}
        ${c.status !== 'ready' && !this.editor ? `<a class="btn sec sm" target="_blank" rel="noopener" href="${reshootLink(c, cl)}">Ask for a new photo</a>` : ''}
        ${SEE(c) && c.status === 'awaiting_payment' ? `<label class="btn sec sm" title="Adds a watermark and shows it to the client before they pay">Upload preview<input type="file" accept="image/*" hidden data-preview></label>` : ''}
        ${!this.editor && c.status === 'awaiting_payment' ? '<button class="btn sec sm" data-st="received">Mark paid</button>' : ''}
        ${!this.editor && SEE(c) && !c.paid && c.status !== 'awaiting_payment' ? '<button class="btn sec sm" data-paid>Mark paid</button>' : ''}
        ${!this.editor && SEE(c) && !c.paid ? '<span class="due" style="background:#FFF4DE;color:#8A5A00">Unpaid · client sees watermarked previews</span>' : ''}
        ${c.status === 'received' ? `<button class="btn sec sm" data-st="in_studio">${this.editor ? 'Start editing' : 'Mark in studio'}</button>` : ''}
        ${c.status !== 'ready' ? `<button class="btn ok sm" data-st="ready"${SEE(c) ? ' disabled data-needqa' : ''}>${this.editor ? 'Deliver' : 'Mark ready'}</button>` : ''}
        ${this.editor ? '' : `${cl.whatsapp ? `<a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/${cl.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(c.brand === 'aspeto' ? (c.paid ? `Olá ${(cl.name || '').split(' ')[0]}, as fotos do imóvel "${c.title}" estão prontas. Pode descarregá-las aqui: ${CFG.aspetoApp}` : `Olá ${(cl.name || '').split(' ')[0]}, as fotos do imóvel "${c.title}" estão prontas! Veja como ficaram na sua área de cliente e pague para as descarregar: ${CFG.aspetoApp}`) : (c.paid ? `Hi ${(cl.name || '').split(' ')[0]}, your studio photos of the ${c.title} are ready. Download them here: ${CFG.site}app/` : `Hi ${(cl.name || '').split(' ')[0]}, your studio photos of the ${c.title} are ready! See them in your account and pay to download: ${CFG.site}app/`))}">${ICON.wa} Tell client</a>` : ''}
        <a class="btn sec sm" href="mailto:${esc(cl.email)}?subject=${encodeURIComponent(c.brand === 'aspeto' ? 'As fotos do seu imóvel estão prontas · Aspeto Growth' : 'Your studio photos are ready · Glossd')}&body=${encodeURIComponent(c.brand === 'aspeto' ? `Olá ${(cl.name || '').split(' ')[0]},\n\nAs fotos do imóvel "${c.title}" estão prontas. ${c.paid ? 'Pode descarregá-las aqui' : 'Veja como ficaram e pague para as descarregar'}: ${CFG.aspetoApp}\n\nAspeto Growth` : `Hi ${(cl.name || '').split(' ')[0]},\n\nThe studio photos of your ${c.title} are ready. ${c.paid ? 'Download them here' : 'See them and pay to download'}: ${CFG.site}app/\n\nGlossd`)}">Email client</a>
`}
      </div></article>`; }).join('');
    for (const c of list) {
      const card = el.querySelector(`[data-id="${c.id}"]`), base = `clients/${c.client_id}/${c.id}`;
      const ins = await listFiles(base + '/in'), outs = await listFiles(base + '/out');
      const [ui, uo] = await Promise.all([signed(ins), signed(outs)]);
      card.querySelector('[data-in]').innerHTML = ui.map(x => `<img src="${x}" data-zoom alt="">`).join('') || '<span class="small">No photos</span>';
      if (uo.length) card.querySelector('[data-out]').innerHTML = uo.map(x => `<img src="${x}" data-zoom alt="">`).join('');
      card._ins = ins; card._outs = outs;
    }
  },
  bind() {
    const el = $('#adList'); if (el._bound) return; el._bound = true;
    const ctx = t => { const card = t.closest('.ad-car'); if (!card) return null; const c = this.cars.find(x => x.id === card.dataset.id); return c && { card, c, base: `clients/${c.client_id}/${c.id}` }; };
    el.addEventListener('click', async e => {
      const pd = e.target.closest('[data-paid]');
      if (pd) { const x = ctx(pd); if (!x) return; const { error } = await sb.from('glossd_cars').update({ paid: true }).eq('id', x.c.id); toast(error ? 'Could not update' : 'Marked paid'); this.load(); return; }
      const t = e.target.closest('[data-dlin],[data-st]'); if (!t) return; const x = ctx(t); if (!x) return;
      if (t.matches('[data-dlin]')) { zipDownload(x.card._ins || await listFiles(x.base + '/in'), x.c.title + '-originals', t); return; }
      const outs = x.card._outs || await listFiles(x.base + '/out');
      if (t.dataset.st === 'ready' && !outs.length) { toast('Upload the studio photos first'); return; }
      if (this.editor) { const { error } = await sb.rpc('aspeto_editor_update', { p_id: x.c.id, p_status: t.dataset.st, p_photos_out: outs.length || null }); toast(error ? 'Could not update' : t.dataset.st === 'ready' ? 'Delivered. The studio will tell the client.' : 'Started'); this.load(); return; }
      const { error } = await sb.from('glossd_cars').update(t.dataset.st === 'received' ? { status: 'received', paid: true } : { status: t.dataset.st }).eq('id', x.c.id); toast(error ? 'Could not update' : 'Updated'); this.load();
    });
    el.addEventListener('change', async e => {
      const pv = e.target.closest('[data-preview]');
      if (pv) { const x = ctx(pv); const f = pv.files[0]; if (!x || !f) return; toast('Uploading preview…');
        const blob = await watermark(f, x.c.brand); const { error } = await sb.storage.from(B).upload(`${x.base}/preview/preview-01.jpg`, blob, { contentType: 'image/jpeg', upsert: true });
        if (error) { toast('Could not upload'); return; }
        const cl = this.clients[x.c.client_id] || {}; toast('Preview ready for the client');
        if (cl.whatsapp) window.open(`https://wa.me/${cl.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(x.c.brand === 'glossd' ? `Hi ${(cl.name || '').split(' ')[0]}, we edited one photo of your ${x.c.title} so you can see the result. It's in your account: ${CFG.site}app/` : `Olá ${(cl.name || '').split(' ')[0]}, já editámos uma foto do imóvel "${x.c.title}" para ver como fica. Está na sua área de cliente: ${CFG.aspetoApp}`)}`, '_blank');
        this.load(); return; }
      const q = e.target.closest('[data-qa]');
      if (q) { const card = q.closest('.ad-car'); const all = $$('[data-qa]', card).every(i => i.checked); const b = card.querySelector('[data-needqa]'); if (b) b.disabled = !all; return; }
      const inp = e.target.closest('[data-upload]'); if (!inp) return; const x = ctx(inp); if (!x) return;
      const lab = x.card.querySelector('[data-vlabel]'); const addLabel = lab && lab.checked;
      const fs = [...inp.files]; if (!fs.length) return; let n = (await listFiles(x.base + '/out')).length, ok = 0;
      toast(`Uploading ${fs.length} photo${fs.length > 1 ? 's' : ''}…`);
      for (const raw of fs) { n++; const fl = addLabel ? await virtualLabel(raw) : raw;
        const ext = addLabel ? 'jpg' : (((raw.name.split('.').pop() || 'jpg').toLowerCase()).replace(/[^a-z0-9]/g, '') || 'jpg');
        const { error } = await sb.storage.from(B).upload(`${x.base}/out/${x.c.brand === 'aspeto' ? 'foto' : 'studio'}-${String(n).padStart(2, '0')}${addLabel ? '-staging' : ''}.${ext}`, fl, { contentType: addLabel ? 'image/jpeg' : (raw.type || 'image/jpeg'), upsert: true }); if (!error) ok++;
        if (SEE(x.c) && !x.c.paid) { const wm = await watermark(fl, x.c.brand); await sb.storage.from(B).upload(`${x.base}/preview/preview-${String(n).padStart(2, '0')}.jpg`, wm, { contentType: 'image/jpeg', upsert: true }); } }
      if (this.editor) await sb.rpc('aspeto_editor_update', { p_id: x.c.id, p_status: null, p_photos_out: n });
      else await sb.from('glossd_cars').update({ photos_out: n, status: x.c.status === 'received' ? 'in_studio' : x.c.status }).eq('id', x.c.id);
      toast(ok === fs.length ? 'Studio photos uploaded' : `${fs.length - ok} upload(s) failed`); this.load();
    });
  },
};

const SEE = c => c.brand === 'aspeto' || c.brand === 'glossd';
const PACKN = c => c.brand === 'glossd' ? 8 : 10;
const QA_G = ['Car unchanged: paint, body, wheels and any damage as in the original', 'Plate handled as the client asked', 'Clean background, natural reflections and shadows', 'Straight lines, true colours, no artefacts'];
const QA = ['Walls, floor, windows and view match the original', 'No defect hidden (damp, cracks, wear)', 'Virtual staging carries the label', 'Straight lines, natural colours, no artefacts'];
function reshootLink(c, cl) {
  const first = (cl.name || '').split(' ')[0];
  const txt = c.brand === 'aspeto'
    ? `Olá ${first}, recebemos as fotos do imóvel "${c.title}". Para ficarem perfeitas, pode tirar de novo a foto de [divisão]? De dia, luzes acesas, telemóvel na horizontal e à altura do peito. Obrigado!`
    : `Hi ${first}, we got the photos of your ${c.title}. To get a perfect result, could you retake the [angle] photo? Daylight, whole car in frame, phone at headlight height. Thanks!`;
  return cl.whatsapp ? `https://wa.me/${cl.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(txt)}` : `mailto:${cl.email}?subject=${encodeURIComponent(c.brand === 'aspeto' ? 'Uma foto nova, por favor' : 'One more photo, please')}&body=${encodeURIComponent(txt)}`;
}
function watermark(file, brand) {
  const WM = brand === 'glossd' ? 'GLOSSD · PREVIEW' : 'ASPETO GROWTH · PRÉ-VISUALIZAÇÃO', WS = brand === 'glossd' ? 'rgba(10,10,10,.35)' : 'rgba(2,51,44,.35)';
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const M = 1600, r = Math.min(1, M / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      const fs = Math.round(c.width / 18); g.save(); g.translate(c.width / 2, c.height / 2); g.rotate(-Math.PI / 9);
      g.font = `800 ${fs}px Montserrat, Arial, sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.45)'; g.strokeStyle = WS; g.lineWidth = 2;
      for (let y = -c.height; y <= c.height; y += fs * 3) { g.strokeText(WM, 0, y); g.fillText(WM, 0, y); }
      g.restore(); c.toBlob(b => res(b || file), 'image/jpeg', .85);
    };
    img.onerror = () => res(file); img.src = URL.createObjectURL(file);
  });
}
function virtualLabel(file) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const fs = Math.max(14, Math.round(img.width / 55)), pad = Math.round(fs * .6), txt = 'Decoração virtual';
      g.font = `600 ${fs}px Inter, Arial, sans-serif`; const w = g.measureText(txt).width + pad * 2, h = fs + pad * 1.4, x = pad * 1.5, y = img.height - h - pad * 1.5;
      g.fillStyle = 'rgba(2,51,44,.82)'; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, h / 2) : g.rect(x, y, w, h); g.fill();
      g.fillStyle = '#FFEFB3'; g.textBaseline = 'middle'; g.fillText(txt, x + pad, y + h / 2 + 1);
      c.toBlob(b => res(b || file), 'image/jpeg', .92);
    };
    img.onerror = () => res(file); img.src = URL.createObjectURL(file);
  });
}

/* push notifications for the admin */
const Push = {
  async init() {
    const b = $('#pushBtn'); if (!b) return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { b.textContent = 'Notifications: add to Home Screen first'; b.disabled = true; return; }
    const reg = await navigator.serviceWorker.register('sw.js');
    const sub = await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') { b.textContent = 'Notifications on'; b.className = 'btn ok'; }
    b.onclick = () => this.enable(reg, b);
  },
  async enable(reg, b) {
    b.disabled = true;
    try {
      if (await Notification.requestPermission() !== 'granted') { toast('Notifications blocked in the browser settings'); b.disabled = false; return; }
      const { key } = await fetch(CFG.url + '/functions/v1/glossd-notify?key=vapid').then(r => r.json());
      const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - key.length % 4) % 4));
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
      const j = sub.toJSON();
      const { error } = await sb.from('glossd_push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint', ignoreDuplicates: true });
      if (error) throw error;
      b.textContent = 'Notifications on'; b.className = 'btn ok'; toast('You will get a notification for every new car');
    } catch (e) { toast('Could not turn on notifications'); }
    b.disabled = false;
  },
};

/* boot */
bindAuth(); bindSheet();
sb.auth.getSession().then(({ data }) => onSession(data.session));
sb.auth.onAuthStateChange((ev, s) => { setTimeout(() => { if (ev === 'SIGNED_IN') onSession(s); if (ev === 'SIGNED_OUT') onSession(null); }, 0); });
})();
