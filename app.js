/* MotoCare — routine motorcycle maintenance tracker.
 * Vanilla JS, no dependencies. All data is stored in the browser (localStorage).
 */
'use strict';

/* ---------- Constants ---------- */
const STORAGE_KEY = 'motocare.v1';
const PALETTE = ['#ff7a1a', '#3ecf8e', '#8aa8ff', '#ff5d8f', '#ffc04d', '#b48aff', '#2ec5d3'];
const TYPE_LABEL = { scooter: 'Scooter (automatic)', manual: 'Manual / Sport' };
const STATUS_LABEL = { overdue: 'Overdue', soon: 'Due soon', ok: 'OK', unknown: 'No record' };
const STATUS_ORDER = { overdue: 0, soon: 1, unknown: 2, ok: 3 };
const ZERO_DECIMAL = ['IDR', 'JPY', 'VND', 'KRW', 'CLP', 'HUF', 'TWD'];
const CURRENCIES = [
  ['IDR', 'Indonesian Rupiah (Rp)'], ['USD', 'US Dollar ($)'], ['EUR', 'Euro (€)'], ['GBP', 'British Pound (£)'],
  ['MYR', 'Malaysian Ringgit (RM)'], ['SGD', 'Singapore Dollar (S$)'], ['THB', 'Thai Baht (฿)'], ['PHP', 'Philippine Peso (₱)'],
  ['VND', 'Vietnamese Dong (₫)'], ['INR', 'Indian Rupee (₹)'], ['JPY', 'Japanese Yen (¥)'], ['AUD', 'Australian Dollar (A$)'],
];

/* Recommended intervals [name, every km, every months]. 0 = not tracked on that axis.
 * Typical values; always check your owner's manual. */
const TEMPLATES = {
  scooter: [
    ['Engine oil change', 2000, 2],
    ['Gear (final drive) oil', 8000, 8],
    ['CVT cleaning', 8000, 8],
    ['CVT drive belt', 24000, 24],
    ['Air filter', 12000, 12],
    ['Spark plug', 8000, 12],
    ['Throttle body cleaning', 10000, 12],
    ['Brake pads inspection', 4000, 4],
    ['Brake fluid', 0, 24],
    ['Coolant', 12000, 24],
    ['Tire pressure & tread check', 1000, 1],
    ['Battery check', 0, 6],
  ],
  manual: [
    ['Engine oil change', 3000, 3],
    ['Oil filter', 6000, 6],
    ['Chain clean & lube', 500, 1],
    ['Chain slack adjustment', 1000, 1],
    ['Air filter', 12000, 12],
    ['Spark plug', 8000, 12],
    ['Brake pads inspection', 4000, 4],
    ['Brake fluid', 0, 24],
    ['Coolant', 12000, 24],
    ['Tire pressure & tread check', 1000, 1],
    ['Battery check', 0, 6],
    ['Valve clearance check', 16000, 0],
    ['Chain & sprocket set', 20000, 0],
  ],
};

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  home: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  list: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sparkles: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>',
};

/* ---------- Helpers ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, size = 18) =>
  `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

function toISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parseISO(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
const todayISO = () => toISO(new Date());
function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISO(d);
}
function addMonths(iso, n) {
  const d = parseISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}
function addDays(iso, n) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);

const fmtNum = (n) => new Intl.NumberFormat().format(Math.round(n || 0));
function fmtMoney(n) {
  const cur = state.settings.currency;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency', currency: cur,
      maximumFractionDigits: ZERO_DECIMAL.includes(cur) ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(n || 0);
  } catch {
    return `${cur} ${fmtNum(n)}`;
  }
}
function fmtCompact(n) {
  try { return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n); }
  catch { return fmtNum(n); }
}
const fmtDate = (iso) => (iso ? new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(parseISO(iso)) : '—');
const unit = () => state.settings.unit;
function humanDays(d) {
  if (d < 14) return `${d} day${d === 1 ? '' : 's'}`;
  if (d < 60) return `${Math.round(d / 7)} weeks`;
  const m = Math.round(d / 30.44);
  return `${m} month${m === 1 ? '' : 's'}`;
}
function relDays(iso) {
  const d = daysBetween(iso, todayISO());
  if (d === 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 0) return `in ${humanDays(-d)}`;
  return `${humanDays(d)} ago`;
}

/* ---------- State ---------- */
function defaultState() {
  return {
    version: 1,
    settings: { currency: 'IDR', unit: 'km', soonKm: 300, soonDays: 14 },
    bikes: [],
    tasks: [],
    records: [],
    activeBikeId: null,
  };
}
function migrate(s) {
  const d = defaultState();
  return {
    ...d,
    ...s,
    settings: { ...d.settings, ...(s.settings || {}) },
    bikes: Array.isArray(s.bikes) ? s.bikes : [],
    tasks: Array.isArray(s.tasks) ? s.tasks : [],
    records: Array.isArray(s.records) ? s.records : [],
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? migrate(JSON.parse(raw)) : defaultState();
  } catch (err) {
    console.error('Failed to load MotoCare data', err);
    return defaultState();
  }
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error(err);
    toast('Could not save data (storage full or blocked)', 'error');
  }
}

let state = load();
const ui = { scheduleFilter: 'all', historyQuery: '', historyScope: 'bike' };
const editing = { bike: null, record: null, recordBike: null, task: null, odoBike: null };

/* ---------- Selectors ---------- */
const getBike = (id) => state.bikes.find((b) => b.id === id);
function activeBike() {
  let b = getBike(state.activeBikeId);
  if (!b && state.bikes.length) {
    b = state.bikes[0];
    state.activeBikeId = b.id;
  }
  return b || null;
}
const tasksFor = (bikeId) => state.tasks.filter((t) => t.bikeId === bikeId);
const recordsFor = (bikeId) =>
  state.records.filter((r) => !bikeId || r.bikeId === bikeId).sort((a, b) => (b.date.localeCompare(a.date)) || (b.odometer - a.odometer));

function recordItems(r) {
  const named = (r.taskIds || []).map((id, i) => state.tasks.find((t) => t.id === id)?.name || r.taskNames?.[i] || 'Removed item');
  return { named, other: r.other || [] };
}

/** Most recent service for a task: latest record containing it, otherwise the manual baseline. */
function lastService(task) {
  let best = null;
  for (const r of state.records) {
    if (r.bikeId !== task.bikeId || !(r.taskIds || []).includes(task.id)) continue;
    if (!best || r.date > best.date || (r.date === best.date && r.odometer > best.odometer)) best = r;
  }
  if (best) return { km: best.odometer, date: best.date, recordId: best.id };
  if (task.baseKm != null || task.baseDate) return { km: task.baseKm ?? null, date: task.baseDate || null, base: true };
  return null;
}

/** Average distance per day, from odometer updates and service records (needs ≥ 7 days of data). */
function kmPerDay(bike) {
  const pts = [...(bike.odoLog || [])];
  state.records.filter((r) => r.bikeId === bike.id).forEach((r) => pts.push({ date: r.date, km: r.odometer }));
  pts.push({ date: todayISO(), km: bike.odometer });
  if (pts.length < 2) return null;
  pts.sort((a, b) => a.date.localeCompare(b.date) || a.km - b.km);
  const first = pts[0];
  const last = pts[pts.length - 1];
  const days = daysBetween(first.date, last.date);
  if (days < 7 || last.km <= first.km) return null;
  return (last.km - first.km) / days;
}

function taskStatus(task, bike, kpd = kmPerDay(bike)) {
  const { soonKm, soonDays } = state.settings;
  const today = todayISO();
  const last = lastService(task);
  const s = { last, kmLeft: null, daysLeft: null, dueKm: null, dueDate: null, estDate: null, progress: 0, status: 'unknown' };
  if (!last) return s;

  if (task.intervalKm > 0 && last.km != null) {
    s.dueKm = last.km + task.intervalKm;
    s.kmLeft = s.dueKm - bike.odometer;
    s.progress = Math.max(s.progress, (bike.odometer - last.km) / task.intervalKm);
    if (kpd && s.kmLeft > 0) s.estDate = addDays(today, Math.round(s.kmLeft / kpd));
  }
  if (task.intervalMonths > 0 && last.date) {
    s.dueDate = addMonths(last.date, task.intervalMonths);
    s.daysLeft = daysBetween(today, s.dueDate);
    const total = daysBetween(last.date, s.dueDate);
    s.progress = Math.max(s.progress, total > 0 ? daysBetween(last.date, today) / total : 1);
  }
  if (s.kmLeft == null && s.daysLeft == null) return s;

  if ((s.kmLeft != null && s.kmLeft <= 0) || (s.daysLeft != null && s.daysLeft <= 0)) s.status = 'overdue';
  else if ((s.kmLeft != null && s.kmLeft <= soonKm) || (s.daysLeft != null && s.daysLeft <= soonDays)) s.status = 'soon';
  else s.status = 'ok';
  return s;
}

function bikeItems(bike) {
  const kpd = kmPerDay(bike);
  return tasksFor(bike.id)
    .map((t) => ({ t, s: taskStatus(t, bike, kpd) }))
    .sort((a, b) => STATUS_ORDER[a.s.status] - STATUS_ORDER[b.s.status] || b.s.progress - a.s.progress || a.t.name.localeCompare(b.t.name));
}
function countStatuses(items) {
  const c = { overdue: 0, soon: 0, ok: 0, unknown: 0 };
  items.forEach((x) => c[x.s.status]++);
  return c;
}

/* ---------- Text builders ---------- */
function intervalText(t) {
  const parts = [];
  if (t.intervalKm > 0) parts.push(`${fmtNum(t.intervalKm)} ${unit()}`);
  if (t.intervalMonths > 0) parts.push(`${t.intervalMonths} month${t.intervalMonths === 1 ? '' : 's'}`);
  return `Every ${parts.join(' or ')}`;
}
function lastText(s) {
  if (!s.last) return 'No service recorded';
  const bits = [];
  if (s.last.date) bits.push(fmtDate(s.last.date));
  if (s.last.km != null) bits.push(`${fmtNum(s.last.km)} ${unit()}`);
  return `Last: ${bits.join(' @ ')}${s.last.base ? ' (baseline)' : ''}`;
}
function dueText(s) {
  if (!s.last) return '<span class="muted">Log a service to start tracking</span>';
  const parts = [];
  if (s.kmLeft != null) parts.push(s.kmLeft > 0 ? `<b>${fmtNum(s.kmLeft)} ${unit()}</b> left` : s.kmLeft === 0 ? '<b>due now</b>' : `<b>${fmtNum(-s.kmLeft)} ${unit()}</b> overdue`);
  if (s.daysLeft != null) parts.push(s.daysLeft > 0 ? `<b>${humanDays(s.daysLeft)}</b> left` : s.daysLeft === 0 ? '<b>due today</b>' : `<b>${humanDays(-s.daysLeft)}</b> overdue`);
  if (!parts.length) return '<span class="muted">Add a last-done date or odometer to track</span>';
  const next = [];
  if (s.dueKm != null) next.push(`at ${fmtNum(s.dueKm)} ${unit()}`);
  if (s.dueDate) next.push(`by ${fmtDate(s.dueDate)}`);
  let txt = parts.join(' · ');
  if (next.length) txt += ` <span class="muted">— next ${next.join(' or ')}</span>`;
  if (s.estDate && (!s.dueDate || s.estDate < s.dueDate)) txt += ` <span class="muted">(est. ${fmtDate(s.estDate)} at your pace)</span>`;
  return txt;
}
const badge = (status) => `<span class="badge ${status}">${STATUS_LABEL[status]}</span>`;
const bikeSubtitle = (b) => [b.year, b.make, b.model].filter(Boolean).join(' ');

/* ---------- Views ---------- */
const VIEWS = { dashboard: viewDashboard, schedule: viewSchedule, history: viewHistory, garage: viewGarage, settings: viewSettings };

function render() {
  const route = location.hash.slice(1) || 'dashboard';
  const view = VIEWS[route] ? route : 'dashboard';
  $$('.tabs a').forEach((a) => (a.dataset.tab === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  renderBikeSelect();
  $('#view').innerHTML = VIEWS[view]();
  $$('.unit').forEach((el) => (el.textContent = unit()));
  $$('.currency-code').forEach((el) => (el.textContent = state.settings.currency));
  updateTitle();
}

function updateTitle() {
  const bike = activeBike();
  const overdue = bike ? countStatuses(bikeItems(bike)).overdue : 0;
  document.title = `${overdue ? `(${overdue}) ` : ''}MotoCare — Motorcycle Maintenance Tracker`;
}

function renderBikeSelect() {
  const wrap = $('#bikeSwitch');
  const sel = $('#bikeSelect');
  const bike = activeBike();
  wrap.hidden = !state.bikes.length;
  if (!bike) return;
  sel.innerHTML = state.bikes.map((b) => `<option value="${b.id}" ${b.id === bike.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('');
  $('#bikeDot').style.background = bike.color || 'var(--accent)';
}

function viewEmpty() {
  return `
  <section class="empty">
    <div class="empty-icon">${icon('bike', 44)}</div>
    <h1>Keep your motorcycle in top shape</h1>
    <p>Track oil changes, chain care, brakes and more. MotoCare reminds you what's due based on both mileage and time — whichever comes first.</p>
    <div class="row" style="justify-content:center">
      <button class="btn primary" data-action="add-bike">${icon('plus')} Add your motorcycle</button>
      <button class="btn" data-action="sample">${icon('sparkles')} Try with sample data</button>
    </div>
    <div class="features">
      <div class="card">${icon('calendar', 22)}<strong>Smart schedules</strong><span class="muted small">Recommended intervals for scooters and manual bikes, fully customizable.</span></div>
      <div class="card">${icon('alert', 22)}<strong>Due reminders</strong><span class="muted small">See what's overdue or coming up, with estimated dates based on how much you ride.</span></div>
      <div class="card">${icon('wallet', 22)}<strong>History & costs</strong><span class="muted small">Log every service, track spending, and export to CSV or a JSON backup.</span></div>
    </div>
  </section>`;
}

function viewDashboard() {
  const bike = activeBike();
  if (!bike) return viewEmpty();
  const items = bikeItems(bike);
  const c = countStatuses(items);
  const recs = recordsFor(bike.id);
  const year = new Date().getFullYear();
  const spentYear = recs.filter((r) => r.date.startsWith(String(year))).reduce((a, r) => a + (r.cost || 0), 0);
  const kpd = kmPerDay(bike);
  const attention = items.filter((x) => x.s.status !== 'ok');
  const lastRec = recs[0];

  return `
  <section class="hero" style="--bike:${esc(bike.color)}">
    <div>
      <span class="hero-tag">${TYPE_LABEL[bike.type] || 'Motorcycle'}</span>
      <h1>${esc(bike.name)}</h1>
      <p class="meta muted">${esc(bikeSubtitle(bike)) || '&nbsp;'} ${bike.plate ? `<span class="plate">${esc(bike.plate)}</span>` : ''}</p>
    </div>
    <div class="odo">
      <span class="odo-label">Odometer</span>
      <span class="odo-value">${fmtNum(bike.odometer)} <small>${unit()}</small></span>
      <span class="muted small">${kpd ? `≈ ${fmtNum(kpd * 30)} ${unit()} / month` : 'Update regularly for estimates'}</span>
    </div>
    <div class="hero-actions">
      <button class="btn primary" data-action="log">${icon('wrench')} Log service</button>
      <button class="btn" data-action="odo">${icon('gauge')} Update odometer</button>
    </div>
  </section>

  <section class="stats" aria-label="Summary">
    <a class="stat ${c.overdue ? 'danger' : 'ok'}" href="#schedule" data-filter-link="overdue">
      <span class="stat-label">${icon('alert', 15)} Overdue</span>
      <span class="stat-value">${c.overdue}</span>
      <span class="stat-sub">${c.overdue ? 'Needs service now' : 'Nothing overdue'}</span>
    </a>
    <a class="stat ${c.soon ? 'warn' : ''}" href="#schedule" data-filter-link="soon">
      <span class="stat-label">${icon('clock', 15)} Due soon</span>
      <span class="stat-value">${c.soon}</span>
      <span class="stat-sub">Within ${fmtNum(state.settings.soonKm)} ${unit()} / ${state.settings.soonDays} days</span>
    </a>
    <a class="stat" href="#history">
      <span class="stat-label">${icon('wallet', 15)} Spent in ${year}</span>
      <span class="stat-value">${fmtMoney(spentYear)}</span>
      <span class="stat-sub">${recs.filter((r) => r.date.startsWith(String(year))).length} service(s)</span>
    </a>
    <a class="stat" href="#history">
      <span class="stat-label">${icon('history', 15)} Last service</span>
      <span class="stat-value">${lastRec ? fmtDate(lastRec.date) : '—'}</span>
      <span class="stat-sub">${lastRec ? relDays(lastRec.date) : 'No services logged yet'}</span>
    </a>
  </section>

  <section class="grid-main">
    <div class="card">
      <div class="card-head"><h2>Needs attention</h2><a href="#schedule">Full schedule →</a></div>
      ${!items.length
        ? `<div class="empty-mini"><span>No maintenance items yet.</span><button class="btn sm" data-action="add-task">${icon('plus', 16)} Add item</button></div>`
        : attention.length
          ? `<ul class="task-list">${attention.slice(0, 6).map((x) => taskRow(x, true)).join('')}</ul>
             ${attention.length > 6 ? `<p class="muted small" style="margin-top:10px">+${attention.length - 6} more in the <a href="#schedule">schedule</a></p>` : ''}`
          : `<div class="all-good">${icon('check', 22)} All caught up — nothing due soon. Ride safe!</div>`}
    </div>
    <div class="card">
      <div class="card-head"><h2>Recent services</h2><a href="#history">View all →</a></div>
      ${recs.length
        ? `<ul class="record-list">${recs.slice(0, 4).map((r) => recordRow(r, true)).join('')}</ul>`
        : `<div class="empty-mini"><span>No services logged yet.</span><button class="btn sm" data-action="log">${icon('wrench', 16)} Log first service</button></div>`}
    </div>
  </section>

  ${state.bikes.length > 1 ? `
  <section class="section">
    <div class="card-head"><h2>Your garage</h2><a href="#garage">Manage →</a></div>
    <div class="fleet">
      ${state.bikes.map((b) => {
        const bc = countStatuses(bikeItems(b));
        return `<button class="fleet-item" style="--bike:${esc(b.color)}" data-action="switch-bike" data-id="${b.id}" ${b.id === bike.id ? 'aria-current="true"' : ''}>
          <span class="swatch"></span>
          <span class="grow"><strong>${esc(b.name)}</strong><span class="muted small">${fmtNum(b.odometer)} ${unit()}</span></span>
          ${bc.overdue ? badge('overdue') : bc.soon ? badge('soon') : badge('ok')}
        </button>`;
      }).join('')}
    </div>
  </section>` : ''}`;
}

function taskRow({ t, s }, compact = false) {
  const pct = Math.min(100, Math.max(0, Math.round(s.progress * 100)));
  return `<li class="task status-${s.status}">
    <div class="task-main">
      <div class="task-title"><strong>${esc(t.name)}</strong> ${badge(s.status)}</div>
      <div class="task-meta">${intervalText(t)} · ${lastText(s)}</div>
      ${s.status !== 'unknown' ? `<div class="bar" role="progressbar" aria-label="Interval used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>` : ''}
      <div class="task-due">${dueText(s)}</div>
      ${!compact && t.notes ? `<div class="task-notes">${esc(t.notes)}</div>` : ''}
    </div>
    <div class="task-actions">
      <button class="btn sm" data-action="log" data-task="${t.id}" title="Log this item as done">${icon('check', 16)} Done</button>
      ${compact ? '' : `
        <button class="icon-btn" data-action="edit-task" data-id="${t.id}" aria-label="Edit ${esc(t.name)}">${icon('edit', 17)}</button>
        <button class="icon-btn danger" data-action="delete-task" data-id="${t.id}" aria-label="Delete ${esc(t.name)}">${icon('trash', 17)}</button>`}
    </div>
  </li>`;
}

function recordRow(r, compact = false, showBike = false) {
  const d = parseISO(r.date);
  const { named, other } = recordItems(r);
  const b = getBike(r.bikeId);
  const tags = [...named.map((n) => `<span class="tag">${esc(n)}</span>`), ...other.map((n) => `<span class="tag other">${esc(n)}</span>`)];
  const shown = compact ? tags.slice(0, 3) : tags;
  return `<li class="record ${compact ? 'compact' : ''}">
    <div class="record-date" title="${fmtDate(r.date)}">
      <span class="d">${d.getDate()}</span>
      <span class="m">${d.toLocaleDateString(undefined, { month: 'short' })} ${compact ? '' : `'${String(d.getFullYear()).slice(2)}`}</span>
    </div>
    <div class="record-body">
      <div class="chips">${showBike && b ? `<span class="tag bike" style="background:${esc(b.color)}">${esc(b.name)}</span>` : ''}${shown.join('')}${tags.length > shown.length ? `<span class="tag">+${tags.length - shown.length}</span>` : ''}</div>
      <div class="muted small">${fmtNum(r.odometer)} ${unit()}${r.shop ? ` · ${esc(r.shop)}` : ''}${compact ? ` · ${relDays(r.date)}` : ''}</div>
      ${!compact && r.notes ? `<div class="record-notes">${esc(r.notes)}</div>` : ''}
    </div>
    <div class="record-side">
      <span class="record-cost">${r.cost ? fmtMoney(r.cost) : '<span class="muted">—</span>'}</span>
      ${compact ? '' : `<div class="row" style="gap:2px">
        <button class="icon-btn" data-action="edit-record" data-id="${r.id}" aria-label="Edit service on ${fmtDate(r.date)}">${icon('edit', 17)}</button>
        <button class="icon-btn danger" data-action="delete-record" data-id="${r.id}" aria-label="Delete service on ${fmtDate(r.date)}">${icon('trash', 17)}</button>
      </div>`}
    </div>
  </li>`;
}

function viewSchedule() {
  const bike = activeBike();
  if (!bike) return viewEmpty();
  const items = bikeItems(bike);
  const c = countStatuses(items);
  const f = ui.scheduleFilter;
  const shown = f === 'all' ? items : items.filter((x) => x.s.status === f);
  const chip = (key, label, n) => `<button class="chip" data-action="filter" data-value="${key}" aria-pressed="${f === key}">${label} <span class="count">${n}</span></button>`;

  return `
  <div class="page-head">
    <div>
      <h1>Maintenance schedule</h1>
      <p class="muted">${esc(bike.name)} · ${fmtNum(bike.odometer)} ${unit()} · ${items.length} item${items.length === 1 ? '' : 's'}</p>
    </div>
    <div class="row">
      <button class="btn" data-action="odo">${icon('gauge')} Odometer</button>
      <button class="btn primary" data-action="add-task">${icon('plus')} Add item</button>
    </div>
  </div>
  <div class="toolbar chips" role="group" aria-label="Filter by status">
    ${chip('all', 'All', items.length)}${chip('overdue', 'Overdue', c.overdue)}${chip('soon', 'Due soon', c.soon)}${chip('ok', 'OK', c.ok)}${chip('unknown', 'No record', c.unknown)}
  </div>
  ${shown.length
    ? `<ul class="task-list">${shown.map((x) => taskRow(x)).join('')}</ul>`
    : `<div class="card empty-mini">${items.length ? 'No items match this filter.' : `<span>No maintenance items yet.</span>
        <div class="row" style="justify-content:center">
          <button class="btn primary sm" data-action="add-task">${icon('plus', 16)} Add item</button>
          <button class="btn sm" data-action="apply-template">${icon('sparkles', 16)} Add recommended schedule</button>
        </div>`}</div>`}
  <p class="hint" style="margin-top:16px">Intervals are typical recommendations — always check your owner's manual. Riding in heavy traffic, rain or dust may need shorter intervals.</p>`;
}

function historyRecords() {
  const bike = activeBike();
  const recs = recordsFor(ui.historyScope === 'all' ? null : bike?.id);
  const q = ui.historyQuery.trim().toLowerCase();
  if (!q) return recs;
  return recs.filter((r) => {
    const { named, other } = recordItems(r);
    const hay = [...named, ...other, r.shop, r.notes, r.date, getBike(r.bikeId)?.name].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function historyListHTML() {
  const recs = historyRecords();
  const total = recs.reduce((a, r) => a + (r.cost || 0), 0);
  const showBike = ui.historyScope === 'all' && state.bikes.length > 1;
  return `
    <div class="summary">
      <div class="stat"><span class="stat-label">Services</span><span class="stat-value">${recs.length}</span></div>
      <div class="stat"><span class="stat-label">Total spent</span><span class="stat-value">${fmtMoney(total)}</span></div>
      <div class="stat"><span class="stat-label">Average per service</span><span class="stat-value">${fmtMoney(recs.length ? total / recs.length : 0)}</span></div>
    </div>
    ${recs.length
      ? `<ul class="record-list">${recs.map((r) => recordRow(r, false, showBike)).join('')}</ul>`
      : `<div class="card empty-mini">${ui.historyQuery ? 'No services match your search.' : `<span>No services logged yet.</span><button class="btn primary sm" data-action="log">${icon('wrench', 16)} Log a service</button>`}</div>`}`;
}

function spendChart(recs) {
  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: toISO(d).slice(0, 7), label: d.toLocaleDateString(undefined, { month: 'short' }), year: d.getFullYear(), total: 0 });
  }
  recs.forEach((r) => {
    const m = months.find((x) => x.key === r.date.slice(0, 7));
    if (m) m.total += r.cost || 0;
  });
  const max = Math.max(...months.map((m) => m.total), 1);
  const W = 720, H = 200, top = 20, bottom = 26, bw = W / 12, plotH = H - top - bottom;
  const bars = months.map((m, i) => {
    const h = m.total ? Math.max(4, (m.total / max) * plotH) : 3;
    const x = i * bw + bw * 0.2;
    const y = top + plotH - h;
    return `<g>
      <rect class="bar-rect ${m.total ? '' : 'zero'}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.6).toFixed(1)}" height="${h.toFixed(1)}" rx="5">
        <title>${m.label} ${m.year}: ${fmtMoney(m.total)}</title>
      </rect>
      ${m.total ? `<text class="val" x="${(x + bw * 0.3).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle">${fmtCompact(m.total)}</text>` : ''}
      <text x="${(x + bw * 0.3).toFixed(1)}" y="${H - 8}" text-anchor="middle">${m.label}</text>
    </g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Maintenance spending per month over the last 12 months">
    <line class="grid" x1="0" x2="${W}" y1="${top + plotH + 0.5}" y2="${top + plotH + 0.5}"/>
    ${bars}
  </svg>`;
}

function viewHistory() {
  const bike = activeBike();
  if (!bike) return viewEmpty();
  const scopeRecs = recordsFor(ui.historyScope === 'all' ? null : bike.id);
  return `
  <div class="page-head">
    <div>
      <h1>Service history</h1>
      <p class="muted">${ui.historyScope === 'all' ? 'All motorcycles' : esc(bike.name)}</p>
    </div>
    <div class="row">
      <button class="btn" data-action="export-csv">${icon('download')} Export CSV</button>
      <button class="btn primary" data-action="log">${icon('wrench')} Log service</button>
    </div>
  </div>
  <div class="card" style="margin-bottom:16px">
    <div class="card-head"><h2>Spending — last 12 months</h2><span class="muted small">${fmtMoney(sumLast12(scopeRecs))}</span></div>
    ${spendChart(scopeRecs)}
  </div>
  <div class="toolbar">
    <label class="search">${icon('search', 17)}<span class="sr-only">Search history</span>
      <input id="historySearch" type="search" placeholder="Search work, workshop, notes…" value="${esc(ui.historyQuery)}">
    </label>
    ${state.bikes.length > 1 ? `
    <label class="sr-only" for="historyScope">Show history for</label>
    <select id="historyScope" class="select">
      <option value="bike" ${ui.historyScope === 'bike' ? 'selected' : ''}>This motorcycle</option>
      <option value="all" ${ui.historyScope === 'all' ? 'selected' : ''}>All motorcycles</option>
    </select>` : ''}
  </div>
  <div id="historyList">${historyListHTML()}</div>`;
}

function sumLast12(recs) {
  const from = addMonths(todayISO().slice(0, 8) + '01', -11);
  return recs.filter((r) => r.date >= from).reduce((a, r) => a + (r.cost || 0), 0);
}

function viewGarage() {
  const active = activeBike();
  return `
  <div class="page-head">
    <div>
      <h1>Garage</h1>
      <p class="muted">${state.bikes.length} motorcycle${state.bikes.length === 1 ? '' : 's'}</p>
    </div>
    <button class="btn primary" data-action="add-bike">${icon('plus')} Add motorcycle</button>
  </div>
  <div class="garage">
    ${state.bikes.map((b) => {
      const c = countStatuses(bikeItems(b));
      const recs = recordsFor(b.id);
      const spent = recs.reduce((a, r) => a + (r.cost || 0), 0);
      return `<article class="bike-card ${active && b.id === active.id ? 'active' : ''}" style="--bike:${esc(b.color)}">
        <div class="row" style="justify-content:space-between;align-items:flex-start">
          <div>
            <h3>${esc(b.name)}</h3>
            <p class="muted small">${esc(bikeSubtitle(b)) || TYPE_LABEL[b.type]}</p>
          </div>
          ${b.plate ? `<span class="plate">${esc(b.plate)}</span>` : ''}
        </div>
        <div class="odo-mini">${fmtNum(b.odometer)} <small>${unit()}</small></div>
        <div class="chips">
          ${c.overdue ? `<span class="badge overdue">${c.overdue} overdue</span>` : ''}
          ${c.soon ? `<span class="badge soon">${c.soon} due soon</span>` : ''}
          ${!c.overdue && !c.soon ? '<span class="badge ok">All good</span>' : ''}
        </div>
        <p class="muted small">${recs.length} service${recs.length === 1 ? '' : 's'} · ${fmtMoney(spent)} total</p>
        <div class="bike-card-actions">
          <button class="btn sm ${active && b.id === active.id ? '' : 'primary'}" data-action="open-bike" data-id="${b.id}">${active && b.id === active.id ? 'Open dashboard' : 'Select'}</button>
          <button class="icon-btn" data-action="edit-bike" data-id="${b.id}" aria-label="Edit ${esc(b.name)}">${icon('edit', 17)}</button>
          <button class="icon-btn danger" data-action="delete-bike" data-id="${b.id}" aria-label="Delete ${esc(b.name)}">${icon('trash', 17)}</button>
        </div>
      </article>`;
    }).join('')}
    <button class="add-card" data-action="add-bike">${icon('plus', 28)}<span>Add motorcycle</span></button>
  </div>`;
}

function viewSettings() {
  const s = state.settings;
  return `
  <div class="page-head"><div><h1>Settings</h1><p class="muted">Preferences are saved automatically on this device.</p></div></div>
  <div class="settings">
    <section class="card">
      <h2>Preferences</h2>
      <div class="setting-row">
        <label for="setCurrency"><strong>Currency</strong><br><span class="muted small">Changes the symbol only — existing amounts are not converted</span></label>
        <select id="setCurrency" class="select" data-setting="currency">
          ${CURRENCIES.map(([code, name]) => `<option value="${code}" ${s.currency === code ? 'selected' : ''}>${name}</option>`).join('')}
        </select>
      </div>
      <div class="setting-row">
        <label for="setUnit"><strong>Distance unit</strong><br><span class="muted small">Changes the label only — existing numbers are not converted</span></label>
        <select id="setUnit" class="select" data-setting="unit">
          <option value="km" ${s.unit === 'km' ? 'selected' : ''}>Kilometers (km)</option>
          <option value="mi" ${s.unit === 'mi' ? 'selected' : ''}>Miles (mi)</option>
        </select>
      </div>
      <div class="setting-row">
        <label for="setSoonKm"><strong>"Due soon" distance</strong><br><span class="muted small">Warn when this close to the next service (${unit()})</span></label>
        <input id="setSoonKm" type="number" min="0" step="50" value="${s.soonKm}" data-setting="soonKm">
      </div>
      <div class="setting-row">
        <label for="setSoonDays"><strong>"Due soon" time</strong><br><span class="muted small">Warn this many days before the due date</span></label>
        <input id="setSoonDays" type="number" min="0" step="1" value="${s.soonDays}" data-setting="soonDays">
      </div>
    </section>
    <section class="card">
      <h2>Your data</h2>
      <p class="muted small" style="margin:6px 0 14px">Everything is stored locally in this browser. Export a backup regularly, or to move data to another device.</p>
      <div class="row">
        <button class="btn" data-action="export-json">${icon('download')} Export backup (JSON)</button>
        <button class="btn" data-action="import-json">${icon('upload')} Import backup</button>
        <button class="btn" data-action="sample">${icon('sparkles')} Add sample data</button>
      </div>
    </section>
    <section class="card">
      <h2>Danger zone</h2>
      <p class="muted small" style="margin:6px 0 14px">Permanently delete all motorcycles, schedules and service history from this browser.</p>
      <button class="btn danger" data-action="reset">${icon('trash')} Delete all data</button>
    </section>
  </div>`;
}

/* ---------- Dialogs ---------- */
function openDialog(id) {
  const dlg = document.getElementById(id);
  $$('.unit', dlg).forEach((el) => (el.textContent = unit()));
  $$('.currency-code', dlg).forEach((el) => (el.textContent = state.settings.currency));
  dlg.showModal();
  const first = dlg.querySelector('.modal-body input:not([type=checkbox]):not([type=color]), .modal-body select');
  if (first) setTimeout(() => first.focus(), 30);
}
const closeDialog = (id) => document.getElementById(id).close();

function openBikeDialog(id) {
  const f = $('#bikeForm');
  f.reset();
  const b = id ? getBike(id) : null;
  editing.bike = b ? b.id : null;
  $('#bikeDialogTitle').textContent = b ? 'Edit motorcycle' : 'Add motorcycle';
  $$('.create-only', f).forEach((el) => (el.hidden = !!b));
  if (b) {
    ['name', 'type', 'make', 'model', 'year', 'plate', 'odometer', 'color'].forEach((k) => (f.elements[k].value = b[k] ?? ''));
  } else {
    f.elements.color.value = PALETTE[state.bikes.length % PALETTE.length];
  }
  openDialog('bikeDialog');
}

function openServiceDialog({ recordId, taskId } = {}) {
  const r = recordId ? state.records.find((x) => x.id === recordId) : null;
  const bike = r ? getBike(r.bikeId) : activeBike();
  if (!bike) return toast('Add a motorcycle first', 'warn');
  editing.record = r ? r.id : null;
  editing.recordBike = bike.id;
  const f = $('#serviceForm');
  f.reset();
  $('#serviceDialogTitle').textContent = r ? 'Edit service' : `Log service — ${bike.name}`;
  f.elements.date.value = r ? r.date : todayISO();
  f.elements.date.max = todayISO();
  f.elements.odometer.value = r ? r.odometer : bike.odometer;
  const items = bikeItems(bike);
  $('#serviceTasks').innerHTML = items.length
    ? items.map(({ t, s }) => {
        const checked = r ? (r.taskIds || []).includes(t.id) : t.id === taskId;
        const dot = s.status === 'overdue' || s.status === 'soon' ? `<i class="due-dot ${s.status}" title="${STATUS_LABEL[s.status]}"></i>` : '';
        return `<label class="chip-check"><input type="checkbox" name="task" value="${t.id}" ${checked ? 'checked' : ''}><span>${esc(t.name)} ${dot}</span></label>`;
      }).join('')
    : '<p class="hint">No scheduled items for this motorcycle yet — describe the work under "Other work" below.</p>';
  f.elements.other.value = r ? (r.other || []).join(', ') : '';
  f.elements.cost.value = r && r.cost ? r.cost : '';
  f.elements.shop.value = r ? r.shop || '' : '';
  f.elements.notes.value = r ? r.notes || '' : '';
  const shops = [...new Set(state.records.map((x) => x.shop).filter(Boolean))];
  $('#shopList').innerHTML = shops.map((s) => `<option value="${esc(s)}"></option>`).join('');
  $('#serviceError').textContent = '';
  openDialog('serviceDialog');
}

function openTaskDialog(id) {
  const bike = activeBike();
  if (!bike) return;
  const t = id ? state.tasks.find((x) => x.id === id) : null;
  editing.task = t ? t.id : null;
  const f = $('#taskForm');
  f.reset();
  $('#taskDialogTitle').textContent = t ? 'Edit maintenance item' : 'Add maintenance item';
  if (t) {
    f.elements.name.value = t.name;
    f.elements.intervalKm.value = t.intervalKm || '';
    f.elements.intervalMonths.value = t.intervalMonths || '';
    f.elements.baseKm.value = t.baseKm ?? '';
    f.elements.baseDate.value = t.baseDate || '';
    f.elements.notes.value = t.notes || '';
  }
  f.elements.baseDate.max = todayISO();
  $('#taskError').textContent = '';
  openDialog('taskDialog');
}

function openOdoDialog() {
  const bike = activeBike();
  if (!bike) return;
  editing.odoBike = bike.id;
  const f = $('#odoForm');
  f.reset();
  f.elements.odometer.value = bike.odometer;
  f.elements.date.value = todayISO();
  f.elements.date.max = todayISO();
  $('#odoHint').textContent = `Current: ${fmtNum(bike.odometer)} ${unit()}. Regular updates improve due-date estimates.`;
  openDialog('odoDialog');
  setTimeout(() => f.elements.odometer.select(), 40);
}

/* ---------- Mutations ---------- */
function addTemplateTasks(bike, baseline) {
  const factor = state.settings.unit === 'mi' ? 1 / 1.609344 : 1;
  (TEMPLATES[bike.type] || TEMPLATES.manual).forEach(([name, km, months]) => {
    state.tasks.push({
      id: uid(), bikeId: bike.id, name,
      intervalKm: km ? Math.max(100, Math.round((km * factor) / 100) * 100) : 0,
      intervalMonths: months,
      baseKm: baseline ? bike.odometer : null,
      baseDate: baseline ? todayISO() : null,
      notes: '',
    });
  });
}

function loadSample() {
  if (state.bikes.length && !confirm('Add two sample motorcycles alongside your existing data?')) return;
  const make = (bike, base, recs) => {
    state.bikes.push(bike);
    addTemplateTasks(bike, false);
    const tasks = tasksFor(bike.id);
    tasks.forEach((t) => { t.baseKm = base.km; t.baseDate = base.date; });
    const idOf = (n) => tasks.find((t) => t.name === n)?.id;
    recs.forEach(([ago, km, names, cost, shop, notes = '']) => {
      const ids = names.map(idOf).filter(Boolean);
      state.records.push({
        id: uid(), bikeId: bike.id, date: daysAgoISO(ago), odometer: km, taskIds: ids,
        taskNames: ids.map((id) => tasks.find((t) => t.id === id).name), other: [], cost, shop, notes,
      });
    });
  };
  const vario = {
    id: uid(), name: 'Daily Vario', type: 'scooter', make: 'Honda', model: 'Vario 160', year: 2023, plate: 'B 4821 KZA',
    odometer: 14850, color: '#ff7a1a', createdAt: daysAgoISO(320),
    odoLog: [{ date: daysAgoISO(320), km: 5800 }, { date: daysAgoISO(10), km: 14600 }],
  };
  make(vario, { km: 5800, date: daysAgoISO(320) }, [
    [300, 6100, ['Engine oil change', 'Gear (final drive) oil', 'CVT cleaning'], 185000, 'AHASS Sudirman'],
    [240, 8050, ['Engine oil change'], 65000, 'AHASS Sudirman'],
    [180, 10020, ['Engine oil change', 'Air filter', 'Spark plug', 'Brake pads inspection'], 265000, 'AHASS Sudirman', 'Front pads at ~40%, check again next visit.'],
    [120, 12080, ['Engine oil change', 'Gear (final drive) oil', 'CVT cleaning', 'Throttle body cleaning'], 215000, 'Bengkel Jaya Motor'],
    [50, 13900, ['Engine oil change', 'Tire pressure & tread check'], 70000, 'Bengkel Jaya Motor'],
  ]);
  const ninja = {
    id: uid(), name: 'Weekend Ninja', type: 'manual', make: 'Kawasaki', model: 'Ninja 250', year: 2021, plate: 'D 7712 AB',
    odometer: 22300, color: '#3ecf8e', createdAt: daysAgoISO(215),
    odoLog: [{ date: daysAgoISO(215), km: 17400 }],
  };
  make(ninja, { km: 17400, date: daysAgoISO(215) }, [
    [200, 18000, ['Engine oil change', 'Oil filter', 'Chain clean & lube', 'Chain slack adjustment'], 450000, 'Kawasaki Dealer'],
    [100, 20500, ['Engine oil change', 'Chain clean & lube', 'Brake pads inspection', 'Spark plug'], 520000, 'Kawasaki Dealer', 'Replaced rear brake pads.'],
    [20, 22000, ['Chain clean & lube', 'Chain slack adjustment', 'Tire pressure & tread check'], 40000, 'DIY'],
  ]);
  state.activeBikeId = vario.id;
  save();
  location.hash = '#dashboard';
  render();
  toast('Sample data added');
}

function download(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function exportCSV() {
  const recs = historyRecords();
  if (!recs.length) return toast('No services to export', 'warn');
  const rows = [['Date', 'Motorcycle', `Odometer (${unit()})`, 'Work done', `Cost (${state.settings.currency})`, 'Workshop', 'Notes']];
  recs.forEach((r) => {
    const { named, other } = recordItems(r);
    rows.push([r.date, getBike(r.bikeId)?.name || '', r.odometer, [...named, ...other].join('; '), r.cost || 0, r.shop || '', r.notes || '']);
  });
  const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download('\ufeff' + csv, `motocare-history-${todayISO()}.csv`, 'text/csv;charset=utf-8');
  toast('CSV exported');
}

function importJSON(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.bikes) || !Array.isArray(data.tasks) || !Array.isArray(data.records)) throw new Error('Invalid file');
      if (!confirm(`Replace current data with this backup (${data.bikes.length} motorcycle(s), ${data.records.length} service(s))?`)) return;
      state = migrate(data);
      save();
      render();
      toast('Backup imported');
    } catch (err) {
      console.error(err);
      toast('That file is not a valid MotoCare backup', 'error');
    } finally {
      $('#importFile').value = '';
    }
  };
  reader.readAsText(file);
}

/* ---------- Actions (event delegation) ---------- */
const actions = {
  'close-dialog': (_, el) => el.closest('dialog').close(),
  'add-bike': () => openBikeDialog(),
  'edit-bike': ({ id }) => openBikeDialog(id),
  'delete-bike': ({ id }) => {
    const b = getBike(id);
    if (!b || !confirm(`Delete "${b.name}" and all of its schedules and service history? This cannot be undone.`)) return;
    state.bikes = state.bikes.filter((x) => x.id !== id);
    state.tasks = state.tasks.filter((x) => x.bikeId !== id);
    state.records = state.records.filter((x) => x.bikeId !== id);
    if (state.activeBikeId === id) state.activeBikeId = state.bikes[0]?.id || null;
    save(); render(); toast('Motorcycle deleted');
  },
  'open-bike': ({ id }) => { state.activeBikeId = id; save(); location.hash = '#dashboard'; render(); },
  'switch-bike': ({ id }) => { state.activeBikeId = id; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  log: ({ task }) => openServiceDialog({ taskId: task }),
  'edit-record': ({ id }) => openServiceDialog({ recordId: id }),
  'delete-record': ({ id }) => {
    if (!confirm('Delete this service record?')) return;
    state.records = state.records.filter((r) => r.id !== id);
    save(); render(); toast('Service deleted');
  },
  'add-task': () => openTaskDialog(),
  'edit-task': ({ id }) => openTaskDialog(id),
  'delete-task': ({ id }) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t || !confirm(`Remove "${t.name}" from the schedule? Past service records are kept.`)) return;
    state.tasks = state.tasks.filter((x) => x.id !== id);
    save(); render(); toast('Item removed');
  },
  'apply-template': () => {
    const bike = activeBike();
    if (!bike) return;
    addTemplateTasks(bike, confirm('Start counting intervals from today\'s odometer?\n\nChoose Cancel if you don\'t know when parts were last serviced.'));
    save(); render(); toast('Recommended schedule added');
  },
  odo: () => openOdoDialog(),
  filter: ({ value }) => { ui.scheduleFilter = value; render(); },
  sample: () => loadSample(),
  'export-csv': () => exportCSV(),
  'export-json': () => {
    download(JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2), `motocare-backup-${todayISO()}.json`, 'application/json');
    toast('Backup downloaded');
  },
  'import-json': () => $('#importFile').click(),
  reset: () => {
    if (!confirm('Delete ALL MotoCare data from this browser? Consider exporting a backup first.')) return;
    state = defaultState();
    save(); location.hash = '#dashboard'; render(); toast('All data deleted');
  },
};

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-filter-link]');
  if (link) ui.scheduleFilter = link.dataset.filterLink;
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) {
    e.preventDefault();
    fn(el.dataset, el);
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'bikeSelect') {
    state.activeBikeId = el.value;
    save(); render();
  } else if (el.id === 'historyScope') {
    ui.historyScope = el.value;
    render();
  } else if (el.id === 'importFile') {
    importJSON(el.files[0]);
  } else if (el.dataset.setting) {
    const key = el.dataset.setting;
    state.settings[key] = el.type === 'number' ? Math.max(0, Math.round(Number(el.value) || 0)) : el.value;
    save(); render(); toast('Settings saved');
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'historySearch') {
    ui.historyQuery = e.target.value;
    $('#historyList').innerHTML = historyListHTML();
  }
});

// Close dialogs when clicking the backdrop
$$('dialog.modal').forEach((dlg) => dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }));

/* ---------- Forms ---------- */
$('#bikeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const v = (k) => f.elements[k].value.trim();
  const data = {
    name: v('name'), type: v('type'), make: v('make'), model: v('model'),
    year: v('year') ? Number(v('year')) : null, plate: v('plate').toUpperCase(),
    odometer: Math.max(0, Math.round(Number(v('odometer')) || 0)), color: v('color') || PALETTE[0],
  };
  if (!data.name) return;
  if (editing.bike) {
    const b = getBike(editing.bike);
    if (data.odometer !== b.odometer) (b.odoLog ||= []).push({ date: todayISO(), km: data.odometer });
    Object.assign(b, data);
    toast('Motorcycle updated');
  } else {
    const b = { id: uid(), ...data, odoLog: [{ date: todayISO(), km: data.odometer }], createdAt: todayISO() };
    state.bikes.push(b);
    state.activeBikeId = b.id;
    if (f.elements.useTemplate.checked) addTemplateTasks(b, f.elements.baseline.checked);
    toast(`${b.name} added to your garage`);
    if (location.hash !== '#garage') location.hash = '#dashboard';
  }
  save();
  closeDialog('bikeDialog');
  render();
});

$('#serviceForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const bike = getBike(editing.recordBike);
  if (!bike) return closeDialog('serviceDialog');
  const taskIds = $$('input[name=task]:checked', f).map((i) => i.value);
  const other = f.elements.other.value.split(',').map((s) => s.trim()).filter(Boolean);
  if (!taskIds.length && !other.length) {
    $('#serviceError').textContent = 'Select at least one item or describe the work under "Other work".';
    return;
  }
  const rec = {
    bikeId: bike.id,
    date: f.elements.date.value,
    odometer: Math.max(0, Math.round(Number(f.elements.odometer.value) || 0)),
    taskIds,
    taskNames: taskIds.map((id) => state.tasks.find((t) => t.id === id)?.name || ''),
    other,
    cost: Math.max(0, Number(f.elements.cost.value) || 0),
    shop: f.elements.shop.value.trim(),
    notes: f.elements.notes.value.trim(),
  };
  if (editing.record) {
    Object.assign(state.records.find((r) => r.id === editing.record), rec);
    toast('Service updated');
  } else {
    state.records.push({ id: uid(), ...rec });
    toast(`Service logged — ${taskIds.length + other.length} item${taskIds.length + other.length === 1 ? '' : 's'}`);
  }
  if (rec.odometer > bike.odometer) bike.odometer = rec.odometer;
  save();
  closeDialog('serviceDialog');
  render();
});

$('#taskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const num = (k) => (f.elements[k].value === '' ? null : Math.max(0, Math.round(Number(f.elements[k].value) || 0)));
  const data = {
    name: f.elements.name.value.trim(),
    intervalKm: num('intervalKm') || 0,
    intervalMonths: num('intervalMonths') || 0,
    baseKm: num('baseKm'),
    baseDate: f.elements.baseDate.value || null,
    notes: f.elements.notes.value.trim(),
  };
  if (!data.intervalKm && !data.intervalMonths) {
    $('#taskError').textContent = 'Set a distance interval, a time interval, or both.';
    return;
  }
  if (editing.task) {
    Object.assign(state.tasks.find((t) => t.id === editing.task), data);
    toast('Item updated');
  } else {
    state.tasks.push({ id: uid(), bikeId: activeBike().id, ...data });
    toast('Item added to schedule');
  }
  save();
  closeDialog('taskDialog');
  render();
});

$('#odoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const bike = getBike(editing.odoBike);
  if (!bike) return closeDialog('odoDialog');
  const km = Math.max(0, Math.round(Number(f.elements.odometer.value) || 0));
  if (km < bike.odometer && !confirm(`The new reading (${fmtNum(km)}) is lower than the current one (${fmtNum(bike.odometer)}). Save it as a correction?`)) return;
  const prev = bike.odometer;
  bike.odometer = km;
  (bike.odoLog ||= []).push({ date: f.elements.date.value || todayISO(), km });
  if (bike.odoLog.length > 500) bike.odoLog = bike.odoLog.slice(-500);
  save();
  closeDialog('odoDialog');
  render();
  const diff = km - prev;
  toast(diff > 0 ? `Odometer updated (+${fmtNum(diff)} ${unit()})` : 'Odometer updated');
});

/* ---------- Boot ---------- */
function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach((el) => {
    el.innerHTML = icon(el.dataset.icon, el.classList.contains('brand-mark') ? 22 : 18);
    el.removeAttribute('data-icon');
  });
}

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) { state = load(); render(); } });

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'ok' ? 'check' : 'alert', 16)}<span>${esc(msg)}</span>`;
  $('#toasts').append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3000);
}

hydrateIcons();
render();
