// Project pages: company profile, risk register, SoA controls, readiness and priorities.

let levelFilter = '',
  cellFilter = '',
  statusFilter = '';
const renderPills = (el, arr, cur, fn) => {
  el.innerHTML = arr
    .map(
      ([v, t]) =>
        `<button class="b" style="padding:4px 18px;min-height:44px" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`,
    )
    .join('');
  el.onclick = (x) => {
    const b = x.target.closest('button');
    if (b) fn(b.dataset.v);
  };
};
function renderRisks() {
  const q = normalize($('rq').value.trim()),
    c = $('rc').value;
  renderPills(
    $('rl'),
    [
      ['', tr('All')],
      [tr('High'), tr('High 13')],
      [tr('Medium'), tr('Medium 23')],
      [tr('Low'), tr('Low 16')],
    ],
    levelFilter,
    (v) => {
      levelFilter = v;
      cellFilter = '';
      renderRisks();
    },
  );
  $('hm').innerHTML =
    [5, 4, 3, 2, 1]
      .map(
        (a) =>
          `<span>${a}</span>` +
          [1, 2, 3, 4, 5]
            .map((b) => {
              const n = RISKS.filter((r) => r.impact == a && r.likelihood == b).length;
              return `<button data-k="${a},${b}" ${n ? '' : 'disabled'} aria-pressed="${cellFilter == a + ',' + b}" aria-label="${tr('Impact ')}${a}${tr(', likelihood ')}${b}: ${n}${tr(' risks')}" style="background:${levelOf(a * b)[1]}">${n || ''}</button>`;
            })
            .join(''),
      )
      .join('') +
    '<span></span>' +
    [1, 2, 3, 4, 5].map((b) => `<span>${b}</span>`).join('');
  const l = RISKS.filter(
    (r) =>
      (!levelFilter || levelOf(scoreOf(r))[0] == levelFilter) &&
      (!cellFilter || r.impact + ',' + r.likelihood == cellFilter) &&
      (!c || r.category == c) &&
      (!q ||
        normalize(
          [r.id, r.title, r.plain, r.description, r.asset, OWNERS[r.owner]].join(' '),
        ).includes(q)),
  ).sort((a, b) => scoreOf(b) - scoreOf(a));
  $('rn').textContent = l.length
    ? `${l.length}${tr(' risks, highest score first')}`
    : `${tr('No risks match. Try another word or choose ')}"${tr('All')}".`;
  $('rs').innerHTML = l
    .map((r) =>
      detailsRow(
        'r-' + r.id,
        escapeHtml(r.title),
        levelPill(scoreOf(r)),
        `<p>${escapeHtml(r.plain)}</p><div class="kv">${field(tr('Score before treatment'), `${tr('Impact ')}${r.impact}${tr(' × likelihood ')}${r.likelihood} = ${scoreOf(r)}`) + field(tr('Expected after treatment'), `${r.residualImpact} × ${r.residualLikelihood} = ${r.residualImpact * r.residualLikelihood}${tr(', ')}${levelOf(r.residualImpact * r.residualLikelihood)[0]}`) + field(tr('Decision'), TREATMENTS[r.treatment]) + field(tr('Plan status'), PLAN_STATUS[r.planStatus]) + field(tr('Risk owner'), OWNERS[r.owner]) + field(tr('Action owner'), OWNERS[r.actionOwner]) + field(tr('Due date'), formatDate(r.targetDate)) + field(tr('Review date'), formatDate(r.reviewDate))}</div><div><span class="lb">${tr('What we will do')}</span><p class="en">${escapeHtml(r.action)}</p></div><div><span class="lb">${tr('Controls that treat it')}</span>${controlLinks(r.controls)}</div>${lang == 'ar' ? `<div><span class="lb">${tr('Original text in the Risk Register')}</span><p class="en">${escapeHtml(r.description)}</p></div>` : ''}`,
      ),
    )
    .join('');
}
$('hm').onclick = (x) => {
  const b = x.target.closest('button:not(:disabled)');
  if (b) {
    cellFilter = cellFilter == b.dataset.k ? '' : b.dataset.k;
    levelFilter = '';
    renderRisks();
    if (innerWidth <= 820)
      $('rl').scrollIntoView({
        block: 'start',
      });
  }
};
$('rc').innerHTML =
  `<option value="">${tr('All types')}</option>` +
  Object.keys(CATEGORIES)
    .map(
      (c) =>
        `<option value="${c}">${CATEGORIES[c]} (${RISKS.filter((r) => r.category == c).length})</option>`,
    )
    .join('');
$('rq').oninput = $('rc').onchange = renderRisks;
const IMPLEMENTED = {
  Yes: tr('Fully'),
  Partially: tr('Partly'),
  No: tr('No'),
};
function renderControls() {
  const q = normalize($('cq').value.trim()),
    t = $('ct').value,
    N = (k) => CONTROLS.filter((s) => s.status == k).length;
  renderPills(
    $('cl'),
    [['', tr('All')], ...Object.keys(STATUS).map((k) => [k, STATUS[k][0] + ' ' + N(k)])],
    statusFilter,
    (v) => {
      statusFilter = v;
      renderControls();
    },
  );
  const l = CONTROLS.filter(
    (s) =>
      (!statusFilter || s.status == statusFilter) &&
      (!t || s.id[0] == t) &&
      (!q ||
        normalize([s.id, s.title, s.name, s.whyIncluded, OWNERS[s.owner]].join(' ')).includes(q)),
  );
  $('cn').textContent = l.length
    ? `${l.length}${tr(' controls')}`
    : `${tr('No controls match. Try another word or choose ')}"${tr('All')}".`;
  $('cs').innerHTML = l
    .map((s) =>
      detailsRow(
        'c-' + s.id,
        escapeHtml(s.title),
        pill(...STATUS[s.status]),
        `<p class="en"><b>${escapeHtml(s.name)}</b><br>${escapeHtml(s.requirement)}</p>` +
          (s.status == 'Excluded'
            ? `<div><span class="lb">${tr('Why is it excluded?')}</span><p class="en">${escapeHtml(s.whyExcluded)}</p></div>`
            : `<div class="kv">${
                field(tr('In place?'), IMPLEMENTED[s.implemented]) +
                field(tr('Has evidence?'), s.evidence == 'Yes' ? tr('Yes') : tr('No')) +
                field(tr('Owner|person'), OWNERS[s.owner]) +
                field(
                  tr('Type'),
                  s.type
                    .split('; ')
                    .map((x) => CONTROL_TYPES[x])
                    .join(tr(' and |and')),
                ) +
                field(tr('Finish date'), s.targetDate ? formatDate(s.targetDate) : tr('Done|date'))
              }</div><div><span class="lb">${tr('Where we are and what’s missing')}</span><p class="en">${escapeHtml(s.progress)}</p></div><div><span class="lb">${tr('Why we need it')}</span><p class="en">${escapeHtml(s.whyIncluded)}</p></div>${s.risks.length ? `<div><span class="lb">${tr('Risks it treats')}</span>${riskLinks(s.risks)}</div>` : ''}`),
      ),
    )
    .join('');
}
$('ct').innerHTML =
  `<option value="">${tr('All groups')}</option>` +
  [5, 6, 7, 8]
    .map(
      (k) =>
        `<option value="${k}">${k}. ${THEMES[k]} (${CONTROLS.filter((s) => s.id[0] == k).length})</option>`,
    )
    .join('');
$('cq').oninput = $('ct').onchange = renderControls;
$('pf').innerHTML = [
  [
    tr('What it offers'),
    tr(
      'Charging for individuals and company fleets, finding the nearest free station, booking and starting a charge, online payment, invoices and customer support.',
    ),
  ],
  [
    tr('The team'),
    tr(
      '25 engineers, 20 in operations and maintenance, 15 in customer support, 10 in sales, 8 in finance, legal and HR, and 7 in management.',
    ),
  ],
  [
    tr('Systems'),
    tr(
      'A mobile app, APIs, a central platform that controls stations and billing, databases, and the station controllers.',
    ),
  ],
  [
    tr('Where is the data?'),
    tr(
      'All systems are in the cloud. On the ground there are only the station devices and a small office network.',
    ),
  ],
  [
    tr('Who it depends on'),
    tr(
      'A payment provider, a cloud provider, mobile networks, the charger manufacturer, software vendors, a maps service and electricity companies.',
    ),
  ],
  [
    tr('Software'),
    tr(
      'The app and platform are built in-house. The charger’s own software comes from the manufacturer.',
    ),
  ],
  [
    tr('Laws'),
    tr(
      'Data Protection Law 151 of 2020 (report any breach within 72 hours), Cybercrime Law 175 of 2018, and the electricity regulator’s license.',
    ),
  ],
  [
    tr('What is out of scope'),
    tr('The public electricity grid, the cars themselves and customers’ phones.'),
  ],
]
  .map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`)
  .join('');
$('s1').innerHTML = [
  tr('Under 10,000 EGP, or less than 1 hour of downtime'),
  tr('10,000 to 49,999 EGP, or 1 to 4 hours'),
  tr('50,000 to 249,999 EGP, or 4 to 12 hours'),
  tr('250,000 to 999,999 EGP, or 12 to 48 hours'),
  tr('1 million EGP or more, or over 48 hours'),
]
  .map((t, i) => `<span class="n">${i + 1}</span><span>${t}</span>`)
  .join('');
$('s2').innerHTML = [
  tr('Not expected within 3 years'),
  tr('Once every 2 to 3 years'),
  tr('About once a year'),
  tr('Several times a year'),
  tr('Constantly'),
]
  .map((t, i) => `<span class="n">${i + 1}</span><span>${t}</span>`)
  .join('');
const overdue = RISKS.map((r) => [r, Math.round((today - toTime(r.reviewDate)) / 864e5)])
  .filter((x) => x[1] > 0)
  .sort((a, b) => b[1] - a[1]);
$('lt').textContent = overdue.length
  ? `${tr('Reviews overdue today: ')}${overdue.length}`
  : tr('No reviews are overdue today');
$('late').innerHTML = overdue
  .map(
    ([r, n]) =>
      `<button data-r="${r.id}">${r.id} ${escapeHtml(r.title)}${tr(', late by ')}${formatDays(n)}</button>`,
  )
  .join('');
const STATUS_KEYS = Object.keys(STATUS).slice(0, 3),
  applicable = CONTROLS.filter((s) => s.status != 'Excluded');
$('lg').innerHTML = STATUS_KEYS.map((k) =>
  pill(STATUS[k][0] + ' ' + applicable.filter((s) => s.status == k).length, STATUS[k][1]),
).join('');
$('th').innerHTML = [5, 6, 7, 8]
  .map((t) => {
    const l = applicable.filter((s) => s.id[0] == t);
    return `<div><b>${THEMES[t]}</b> (${l.length}${tr(' required)')}<div class="bar">${STATUS_KEYS.map(
      (k) => {
        const n = l.filter((s) => s.status == k).length;
        return n ? `<i style="flex:${n};background:${STATUS[k][1]};color:var(--d)">${n}</i>` : '';
      },
    ).join('')}</div></div>`;
  })
  .join('');
$('gr').innerHTML = [
  '2026-12-31',
  '2027-01-31',
  '2027-02-28',
  '2027-03-31',
  '2027-04-30',
  '2027-05-31',
  '2027-06-30',
  '2027-07-31',
  '2027-08-31',
]
  .map((m) => {
    const p = Math.round(
      (applicable.filter((s) => s.status == 'Compliant' || (s.targetDate && s.targetDate <= m))
        .length /
        applicable.length) *
        100,
    );
    return `<div><b>${p}%</b><i style="height:calc(${p}% * var(--k))"></i><span>${MONTHS[m.slice(5, 7) - 1]}</span></div>`;
  })
  .join('');
const openByOwner = {};
applicable
  .filter((s) => s.status != 'Compliant')
  .forEach((s) => (openByOwner[s.owner] = (openByOwner[s.owner] || 0) + 1));
const ownerRows = Object.entries(openByOwner).sort((a, b) => b[1] - a[1]);
$('ow').innerHTML = ownerRows
  .map(
    ([o, n]) =>
      `<span>${OWNERS[o]}</span><i style="width:${(n / ownerRows[0][1]) * 100}%"></i><b>${n}</b>`,
  )
  .join('');
const highRisks = RISKS.filter((r) => scoreOf(r) >= 15).map((r) => {
  const l = r.controls
    .filter((c) => controlById[c].targetDate && controlById[c].status != 'Compliant')
    .map((c) => [c, controlById[c].targetDate]);
  const last = l.reduce((m, k) => (k[1] > m ? k[1] : m), r.targetDate);
  return {
    r,
    l,
    last,
    n: Math.round((toTime(last) - toTime(r.targetDate)) / 864e5),
  };
});
const uncovered = new Set(highRisks.map((h) => h.r.id)),
  priorities = [],
  candidates = applicable
    .filter((s) => s.status != 'Compliant')
    .map((s) => ({
      s,
      h: highRisks.filter((h) => h.l.some((k) => k[0] == s.id)).map((h) => h.r.id),
      w: RISKS.filter((r) => r.controls.includes(s.id)).reduce(
        (t, r) => t + scoreOf(r) - r.residualImpact * r.residualLikelihood,
        0,
      ),
    }));
while (uncovered.size) {
  const f = (p) => p.h.filter((i) => uncovered.has(i)).length,
    b = [...candidates].sort((p, q) => f(q) - f(p) || q.w - p.w)[0],
    n = f(b);
  if (!n) break;
  b.h.forEach((i) => uncovered.delete(i));
  priorities.push({
    ...b,
    n,
  });
}
function renderPriorities(n) {
  renderPills(
    $('bg'),
    priorities.map((_, i) => [String(i + 1), i + 1]),
    String(n),
    (v) => renderPriorities(+v),
  );
  $('cv').textContent = priorities.slice(0, n).reduce((t, x) => t + x.n, 0) + ' / 13';
  $('pk').innerHTML = priorities
    .slice(0, n)
    .map(
      (x) =>
        `<li><b class="n" style="direction:ltr">${x.s.id}</b><div><b>${escapeHtml(x.s.title)}</b>${tr(', ')}${OWNERS[x.s.owner]}${riskLinks(x.h)}</div></li>`,
    )
    .join('');
}
renderPriorities(4);
const axisStart = toTime('2027-02-01'),
  axisEnd = toTime('2027-08-01'),
  axisPercent = (t) => ((toTime(t) - axisStart) / (axisEnd - axisStart)) * 100;
$('cf').innerHTML = highRisks
  .map((h) => {
    const r = h.r,
      L = h.l.filter((k) => k[1] > r.targetDate).sort((a, b) => (a[1] < b[1] ? 1 : -1));
    return `<details><summary><b>${r.id}</b><span class="tk"><i style="left:${axisPercent(r.targetDate)}%;width:${axisPercent(h.last) - axisPercent(r.targetDate)}%"></i><b style="left:${axisPercent(r.targetDate)}%"></b></span><span>${h.n ? formatDays(h.n) : tr('On time')}</span></summary><div class="dt"><h3>${escapeHtml(r.title)}</h3>${h.n ? `<p>${tr('It is due to close on ')}${formatDate(r.targetDate)}${tr(', but ')}${L.length}${tr(' of its controls finish after that. The last one ends on ')}${formatDate(h.last)}.</p>${controlLinks(L.map((k) => k[0]))}<p class="fx"><b>${tr('The fix:')}</b>${tr(' change the risk’s date in cell ')}<b dir="ltr">Risk Register!L${RISKS.indexOf(r) + 6}</b>${tr(' to ')}${formatDate(h.last)}${tr(', or bring these controls forward.')}</p>` : `<p>${tr('All its controls finish on or before its date.')}</p>`}</div></details>`;
  })
  .join('');
$('whs').innerHTML = [160, 520]
  .map(
    (x) =>
      `<g transform="translate(${x} 264)"><use href="#rim"/><path d="M-30 -14A33 33 0 0 1 -12 -31L-8 -20A22 22 0 0 0 -20 -9Z" fill="#ff7a2e"/><g class="wh"><circle r="36" fill="none"/>${[...Array(10)].map((_, i) => `<path d="M-2.500 -8L-4 -35H4L2.500 -8Z" fill="#e9e2da" transform="rotate(${i * 36})"/>`).join('')}<circle r="9" fill="#e9e2da"/><circle r="4" fill="#ff9a52"/></g></g>`,
  )
  .join('');
$('sps').innerHTML = [...Array(16)]
  .map(
    (_, i) =>
      `<ellipse class="sp" cx="${(i * 137 + 40) % 880}" cy="${314 + ((i * 29) % 34)}" rx="${12 + (i % 4) * 4}" ry="${3 + (i % 3)}" fill="none" stroke="#ffe2c6" stroke-width="1.5" style="animation-delay:${-((i * 0.37) % 1.1).toFixed(2)}s"/>`,
  )
  .join('');
