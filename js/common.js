// Shared helpers: language, formatting, labels and the small HTML builders used everywhere.

// The language comes from ?lang=, then the last choice, then English.
const store = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {}
  },
};
const lang = (() => {
  const wanted = new URLSearchParams(location.search).get('lang') || store.get('vw-lang');
  return wanted === 'ar' ? 'ar' : 'en';
})();

// English text is the key. A suffix such as "Done|plan" separates texts that match in English only.
function tr(key) {
  if (lang === 'ar') {
    if (key in VW_AR) return VW_AR[key];
    console.warn('Missing Arabic text:', key);
  }
  return key.replace(/\|\w+$/, '');
}

// Translate the static page text in place.
function translatePage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  if (lang === 'en') return;
  const lookup = (text) => VW_AR[text.replace(/\s+/g, ' ').trim()];
  document.title = lookup(document.title) || document.title;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (/^(SCRIPT|STYLE)$/.test(node.parentNode.tagName)) continue;
    const arabic = lookup(node.nodeValue);
    if (arabic)
      node.nodeValue =
        (/^\s/.test(node.nodeValue) ? ' ' : '') + arabic + (/\s$/.test(node.nodeValue) ? ' ' : '');
  }
  for (const name of ['aria-label', 'placeholder'])
    document.querySelectorAll('[' + name + ']').forEach((el) => {
      const arabic = lookup(el.getAttribute(name));
      if (arabic) el.setAttribute(name, arabic);
    });
}
translatePage();

// Game progress carried over when the language button reloads the page.
const saved = (() => {
  try {
    const value = JSON.parse(sessionStorage.getItem('vw-progress')) || {};
    sessionStorage.removeItem('vw-progress');
    return value;
  } catch (_) {
    return {};
  }
})();

const localize = (item) => ({
  ...item,
  title: item.title[lang],
  ...(item.plain && { plain: item.plain[lang] }),
});
const RISKS = VW_RISKS.map(localize),
  CONTROLS = VW_CONTROLS.map(localize);
const $ = (i) => document.getElementById(i),
  escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const levelOf = (s) =>
    s >= 15 ? [tr('High'), '#ff8a3d'] : s >= 8 ? [tr('Medium'), '#ffe27a'] : [tr('Low'), '#b9e8cd'],
  pill = (t, c) => `<span class="t" style="background:${c}">${t}</span>`,
  levelPill = (s) => pill(`${levelOf(s)[0]} ${s}`, levelOf(s)[1]);
const STATUS = {
  Compliant: [tr('Complete'), '#7fe0b0'],
  'In Progress': [tr('In progress'), '#ffc35a'],
  'Non-Compliant': [tr('Not started'), '#ff8f78'],
  Excluded: [tr('Excluded'), '#d8d8d4'],
};
const CATEGORIES = {
  Technical: tr('Technical'),
  Operational: tr('Operations'),
  'Third party': tr('Suppliers'),
  People: tr('People'),
  Compliance: tr('Legal and compliance'),
  Physical: tr('Places and devices'),
  Financial: tr('Financial'),
  Privacy: tr('Privacy'),
};
const OWNERS = {
  CISO: tr('CISO'),
  'Head of Engineering': tr('Head of Engineering'),
  'Head of Cloud and DevOps': tr('Head of Cloud and DevOps'),
  'IT Manager': tr('IT Manager'),
  'Legal and Compliance Manager': tr('Legal and Compliance Manager'),
  'Head of Station Operations': tr('Head of Station Operations'),
  'HR Manager': tr('HR Manager'),
  'Procurement Manager': tr('Procurement Manager'),
  'Facilities Manager': tr('Facilities Manager'),
  'Field Maintenance Manager': tr('Field Maintenance Manager'),
  CEO: tr('CEO'),
  'Finance Manager': tr('Finance Manager'),
};
const TREATMENTS = {
    Mitigate: tr('Reduce it (Mitigate)'),
    Transfer: tr('Share the cost (Transfer)'),
    Avoid: tr('Avoid it'),
    Accept: tr('Accept it'),
  },
  PLAN_STATUS = {
    'In progress': tr('In progress|plan'),
    'Not started': tr('Not started|plan'),
    Completed: tr('Done|plan'),
  },
  CONTROL_TYPES = {
    Preventive: tr('Prevents'),
    Detective: tr('Detects'),
    Corrective: tr('Corrects'),
  };
const THEMES = {
    5: tr('Organization'),
    6: tr('People'),
    7: tr('Places and devices'),
    8: tr('Technical'),
  },
  MONTHS = [
    tr('Jan'),
    tr('Feb'),
    tr('Mar'),
    tr('Apr'),
    tr('May'),
    tr('Jun'),
    tr('Jul'),
    tr('Aug'),
    tr('Sep'),
    tr('Oct'),
    tr('Nov'),
    tr('Dec'),
  ];
const formatDate = (s) => {
    const [y, m, d] = s.split('-');
    return `${+d} ${MONTHS[m - 1]} ${y}`;
  },
  toTime = (s) => Date.parse(s + 'T00:00:00Z'),
  todayLocal = new Date(),
  today = Date.UTC(todayLocal.getFullYear(), todayLocal.getMonth(), todayLocal.getDate());
const formatDays = (n) =>
  n == 1 ? tr('1 day') : n == 2 ? tr('2 days') : n < 11 ? n + tr(' days|few') : n + tr(' days');
const controlById = Object.fromEntries(CONTROLS.map((s) => [s.id, s])),
  riskById = Object.fromEntries(RISKS.map((r) => [r.id, r])),
  scoreOf = (r) => r.impact * r.likelihood,
  field = (k, v) => `<div><b>${k}</b>${v}</div>`;
const controlLinks = (l) =>
    `<div class="ch">${l.map((c) => `<button data-c="${c}">${c} ${escapeHtml(controlById[c].title)}</button>`).join('')}</div>`,
  riskLinks = (l) =>
    `<div class="ch">${l.map((c) => `<button data-r="${c}">${c} ${escapeHtml(riskById[c].title)}</button>`).join('')}</div>`;
const detailsRow = (id, name, t, body) =>
  `<details id="${id}"><summary><b>${id.slice(2)}</b><span>${name}</span>${t}</summary><div class="dt">${body}</div></details>`;
const normalize = (s) =>
  s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
