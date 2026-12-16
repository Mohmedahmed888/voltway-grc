// Controller page: each choice is written to one cell of the demo sheet, and the figures are read back.
// Without SHEET_API the same rules run locally and changes stay on this device.

const CONTROL_FIELDS = {
  control: [
    [
      'applicable',
      'D',
      tr('Does it apply to us?'),
      [
        ['Yes', tr('Yes')],
        ['No', tr('No')],
      ],
    ],
    [
      'implemented',
      'G',
      tr('In place?'),
      [
        ['Yes', tr('Fully')],
        ['Partially', tr('Partly')],
        ['No', tr('No')],
      ],
    ],
    [
      'evidence',
      'L',
      tr('Has evidence?'),
      [
        ['Yes', tr('Yes')],
        ['No', tr('No')],
      ],
    ],
  ],
  risk: [
    ['impact', 'E', tr('Impact'), [1, 2, 3, 4, 5].map((n) => [n, n])],
    ['likelihood', 'F', tr('Likelihood'), [1, 2, 3, 4, 5].map((n) => [n, n])],
    ['planStatus', 'M', tr('Plan status'), Object.entries(PLAN_STATUS)],
    ['reviewDate', 'V', tr('Review date'), null],
  ],
};
const POLL_MS = 20000;

const startingState = () => ({
  controls: CONTROLS.map((c) => ({
    id: c.id,
    applicable: c.status === 'Excluded' ? 'No' : 'Yes',
    implemented: c.implemented,
    evidence: c.evidence === 'Yes' ? 'Yes' : 'No',
  })),
  risks: RISKS.map(({ id, impact, likelihood, planStatus, reviewDate }) => ({
    id,
    impact,
    likelihood,
    planStatus,
    reviewDate,
  })),
});

const desk = {
  type: 'control',
  id: { control: '8.17', risk: 'R-001' },
  data: null,
  log: [],
  busy: false,
  error: '',
  timer: 0,
  saves: 0,
};

// The same formulas as the workbook, used when no sheet is connected.
function calculate(data) {
  data.controls.forEach((c) => {
    if (c.applicable !== 'Yes') c.status = 'Excluded';
    else if (c.implemented === 'Yes') c.status = c.evidence === 'Yes' ? 'Compliant' : 'In Progress';
    else c.status = c.implemented === 'Partially' ? 'In Progress' : 'Non-Compliant';
  });
  data.risks.forEach((r) => {
    r.score = r.impact * r.likelihood;
    r.level = r.score >= 15 ? 'High' : r.score >= 8 ? 'Medium' : 'Low';
    r.overdue = toTime(r.reviewDate) < today;
  });
  const count = (status) => data.controls.filter((c) => c.status === status).length;
  const excluded = count('Excluded');
  const applicableCount = data.controls.length - excluded;
  data.dashboard = {
    applicable: applicableCount,
    compliant: count('Compliant'),
    inProgress: count('In Progress'),
    nonCompliant: count('Non-Compliant'),
    excluded,
    share: applicableCount ? count('Compliant') / applicableCount : 0,
  };
  return data;
}

function loadLocal() {
  try {
    const data = JSON.parse(store.get('vw-control'));
    if (data.controls.length === CONTROLS.length && data.risks.length === RISKS.length)
      return calculate(data);
  } catch (_) {}
  return calculate(startingState());
}

// A plain-text body keeps this a simple request, which is what Apps Script accepts from other sites.
async function callSheet(request) {
  const response = await fetch(
    SHEET_API,
    request ? { method: 'POST', body: JSON.stringify(request) } : {},
  );
  const body = await response.json();
  if (!body.ok) throw new Error(body.error);
  return body;
}

const deskItems = (type) => desk.data[type === 'control' ? 'controls' : 'risks'];
const deskItem = () => deskItems(desk.type).find((x) => x.id === desk.id[desk.type]);
const cellName = (type, column) =>
  (type === 'control' ? 'SoA!' : 'Risk Register!') +
  column +
  (deskItems(type).findIndex((x) => x.id === desk.id[type]) + (type === 'control' ? 11 : 6));
const shareText = () => Math.round(desk.data.dashboard.share * 100) + '%';

async function changeField(name, value) {
  const item = deskItem();
  if (desk.busy || item[name] === value) return;
  const [, column, , options] = CONTROL_FIELDS[desk.type].find((f) => f[0] === name);
  const show = (v) => (options ? (options.find((o) => o[0] === v)?.[1] ?? v) : formatDate(v));
  const entry = {
    id: item.id,
    cell: cellName(desk.type, column),
    from: show(item[name]),
    to: show(value),
    before: shareText(),
  };
  await saveDesk(
    { action: 'set', type: desk.type, id: item.id, field: name, value },
    () => {
      item[name] = value;
    },
    entry,
  );
}

async function saveDesk(request, applyLocally, entry) {
  desk.busy = true;
  desk.saves++;
  desk.error = '';
  renderDesk();
  try {
    if (SHEET_API) desk.data = await callSheet(request);
    else {
      applyLocally();
      calculate(desk.data);
      store.set(
        'vw-control',
        JSON.stringify({ controls: desk.data.controls, risks: desk.data.risks }),
      );
    }
    if (entry) desk.log.unshift({ ...entry, after: shareText() });
    else desk.log = [];
    desk.log.length = Math.min(desk.log.length, 6);
  } catch (error) {
    console.error(error);
    desk.error = tr('The change was not saved. Check the connection and try again.');
  }
  desk.busy = false;
  renderDesk();
}

async function refreshDesk() {
  if (!SHEET_API || desk.busy || document.hidden) return;
  const saves = desk.saves;
  try {
    const data = await callSheet();
    if (saves !== desk.saves) return; // a change was saved meanwhile, so this answer is old
    desk.data = data;
    desk.error = '';
  } catch (error) {
    console.error(error);
    desk.error = tr('The sheet did not answer. Trying again in a few seconds.');
  }
  renderDesk();
}

function renderDesk() {
  const focused = document.activeElement?.dataset?.f;
  $('dk-mode').innerHTML = SHEET_API
    ? `${pill(tr('Connected to the Google Sheet'), '#7fe0b0')}${SHEET_LINK ? `<a class="b" href="${escapeHtml(SHEET_LINK)}" target="_blank" rel="noopener">${tr('Open the sheet')}</a>` : ''}`
    : `${pill(tr('Trial mode'), '#ffc35a')}<span>${tr('No sheet is connected, so changes stay on this device.')}</span>`;
  $('dk-error').textContent = desk.error;
  $('dk-body').hidden = !desk.data;
  $('dk-wait').hidden = !!desk.data || !!desk.error;
  if (!desk.data) return;
  renderPills(
    $('dk-type'),
    [
      ['control', tr('ISO controls')],
      ['risk', tr('Risks')],
    ],
    desk.type,
    (v) => {
      desk.type = v;
      renderDesk();
    },
  );
  const titles = desk.type === 'control' ? controlById : riskById;
  $('dk-item').innerHTML = deskItems(desk.type)
    .map(
      (x) =>
        `<option value="${x.id}" ${x.id === desk.id[desk.type] ? 'selected' : ''}>${x.id} ${escapeHtml(titles[x.id].title)}</option>`,
    )
    .join('');
  const item = deskItem();
  $('dk-fields').innerHTML = CONTROL_FIELDS[desk.type]
    .map(
      ([name, column, text, options]) =>
        `<div><label class="lb" ${options ? '' : 'for="dk-date"'}>${text} <code dir="ltr">${cellName(desk.type, column)}</code></label>${
          options
            ? `<div class="row" role="group" aria-label="${text}">${options
                .map(
                  ([value, shown]) =>
                    `<button class="b" data-f="${name}:${value}" aria-pressed="${item[name] === value}" ${desk.busy ? 'aria-disabled="true"' : ''}>${shown}</button>`,
                )
                .join('')}</div>`
            : `<input type="date" id="dk-date" data-f="${name}" value="${item[name]}" min="2026-01-01" max="2099-12-31">`
        }</div>`,
    )
    .join('');
  const colors = { High: 20, Medium: 8, Low: 1 };
  $('dk-result').innerHTML =
    desk.type === 'control'
      ? `<span>${tr('Status now')}</span>${pill(...STATUS[item.status])}`
      : `<span>${tr('Score now')}</span>${pill(`${levelOf(colors[item.level])[0]} ${item.score}`, levelOf(colors[item.level])[1])}${item.overdue ? pill(tr('Review overdue'), '#ff8f78') : ''}`;
  $('dk-saving').textContent = desk.busy ? tr('Saving...') : '';

  const d = desk.data.dashboard;
  $('dk-share').textContent = shareText();
  $('dk-count').textContent = `${d.compliant} ${tr('complete out of')} ${d.applicable}`;
  const parts = [
    ['Compliant', d.compliant],
    ['In Progress', d.inProgress],
    ['Non-Compliant', d.nonCompliant],
  ];
  $('dk-bar').innerHTML = parts
    .map(([k, n]) =>
      n ? `<i style="flex:${n};background:${STATUS[k][1]};color:var(--d)">${n}</i>` : '',
    )
    .join('');
  $('dk-legend').innerHTML = [...parts, ['Excluded', d.excluded]]
    .map(([k, n]) => pill(`${STATUS[k][0]} ${n}`, STATUS[k][1]))
    .join('');
  const level = (name) => desk.data.risks.filter((r) => r.level === name).length;
  $('dk-risks').innerHTML =
    ['High', 'Medium', 'Low']
      .map((k) => pill(`${levelOf(colors[k])[0]} ${level(k)}`, levelOf(colors[k])[1]))
      .join('') +
    pill(`${tr('Overdue reviews')} ${desk.data.risks.filter((r) => r.overdue).length}`, '#d8d8d4');
  $('dk-log').innerHTML = desk.log.length
    ? desk.log
        .map(
          (x) =>
            `<li><code dir="ltr">${x.cell}</code><span>${x.id}: ${x.from} ${lang === 'ar' ? '←' : '→'} <b>${x.to}</b>${x.before === x.after ? '' : `<br>${tr('Compliance')}: <bdi>${x.before}</bdi> ${lang === 'ar' ? '←' : '→'} <b><bdi>${x.after}</bdi></b>`}</span></li>`,
        )
        .join('')
    : `<li><span>${tr('Nothing yet. Change a value and its cell appears here.')}</span></li>`;
  if (focused) document.querySelector(`[data-f="${focused}"]`)?.focus({ preventScroll: true });
}

$('dk-item').onchange = (event) => {
  desk.id[desk.type] = event.target.value;
  renderDesk();
};
$('dk-fields').onclick = (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const [name, value] = button.dataset.f.split(':');
  changeField(name, desk.type === 'risk' && name !== 'planStatus' ? Number(value) : value);
};
$('dk-fields').onchange = (event) => {
  if (event.target.id === 'dk-date' && event.target.value && event.target.validity.valid)
    changeField('reviewDate', event.target.value);
};
$('dk-reset').onclick = () => {
  if (!desk.busy && desk.data)
    saveDesk({ action: 'reset' }, () => Object.assign(desk.data, startingState()), null);
};

function onControlView(open) {
  clearInterval(desk.timer);
  if (!open) return;
  if (!SHEET_API && !desk.data) desk.data = loadLocal();
  renderDesk();
  if (SHEET_API) {
    refreshDesk();
    desk.timer = setInterval(refreshDesk, POLL_MS);
  }
}
