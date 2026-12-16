// Budget game: pick fixes within a budget, run the year, compare with the best possible answer.

const FIXES = [
  [
    'R-002',
    350,
    tr('Fix the cloud settings'),
    tr('Customer data was exposed by a wrong cloud setting'),
  ],
  [
    'R-009',
    50,
    tr('Test the backups every month'),
    tr('Data was wiped and the backup didn’t work'),
  ],
  [
    'R-020',
    400,
    tr('Secure the APIs and run a penetration test'),
    tr('An attacker got in through the API and changed customer data'),
  ],
  [
    'R-007',
    150,
    tr('Cameras and special keys for stations'),
    tr('A station was broken into and equipment was stolen'),
  ],
  [
    'R-001',
    300,
    tr('Two-step login (MFA)'),
    tr('Customer accounts were stolen and used to charge'),
  ],
  [
    'R-005',
    250,
    tr('A standby system for the platform'),
    tr('The platform went down and all 20 stations stopped'),
  ],
  [
    'R-011',
    200,
    tr('Watch the logs and alerts'),
    tr('An attacker stayed inside for weeks and no one noticed'),
  ],
  [
    'R-003',
    450,
    tr('Protect devices from ransomware'),
    tr('Ransomware locked the company’s files'),
  ],
  [
    'R-017',
    100,
    tr('Collect less customer data'),
    tr('Customers’ locations and trips were leaked'),
  ],
];
let budget = saved.budget || 1000;
const LOSS_PER_EVENT = [0, 5e3, 3e4, 15e4, 625e3, 1e6],
  EVENTS_PER_YEAR = [0, 0.2, 0.4, 1, 3, 5],
  yearlyLoss = (i, l) => LOSS_PER_EVENT[i] * EVENTS_PER_YEAR[l],
  fixes = FIXES.map(([id, c, t, ev]) => {
    const r = riskById[id];
    return {
      id,
      c,
      t,
      ev,
      a: yearlyLoss(r.impact, r.likelihood),
      b: yearlyLoss(r.residualImpact, r.residualLikelihood),
    };
  });
const formatMoney = (n) =>
    n >= 1e6 ? +(n / 1e6).toFixed(2) + tr(' million EGP') : Math.round(n / 1e3) + tr(',000 EGP'),
  formatPrice = (c) =>
    c == 1000 ? tr('1 million EGP') : c > 1000 ? c / 1000 + tr(' million EGP') : c + tr(',000 EGP');
const totalLoss = (m) => fixes.reduce((t, x, i) => t + ((m >> i) & 1 ? x.b : x.a), 0),
  totalCost = (m) => fixes.reduce((t, x, i) => t + ((m >> i) & 1 ? x.c : 0), 0);
let bestPick = 0;
const findBestPick = () => {
  bestPick = 0;
  for (let m = 0; m < 512; m++)
    if (totalCost(m) <= budget && totalLoss(m) < totalLoss(bestPick)) bestPick = m;
};
findBestPick();
const stars = (k) =>
  [0, 1, 2]
    .map(
      (i) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700 5.700 21.300l1.500-7.100L1.800 9.400 9 8.600z" fill="${i < k ? '#ffc35a' : 'rgba(255,255,255,.2)'}"/></svg>`,
    )
    .join('');
let picked = saved.pick || 0,
  attempts = saved.tries || [],
  isRunning = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches,
  scrollToEl = (x, f) => {
    x.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    if (f)
      x.focus({
        preventScroll: true,
      });
  };
function renderCards() {
  const left = budget - totalCost(picked);
  $('gc').innerHTML = fixes
    .map((x, i) => {
      const on = (picked >> i) & 1;
      return `<button data-i="${i}" aria-pressed="${!!on}" ${isRunning || (!on && x.c > left) ? 'disabled' : ''}><b>${x.t}</b><span class="pr">${formatPrice(x.c)}</span><small>${tr('Without it: ')}${x.ev}${tr('. Loss: ')}${formatMoney(x.a)}.</small></button>`;
    })
    .join('');
  $('gm').textContent = left
    ? `${tr('You have ')}${formatPrice(left)}`
    : tr('You spent the whole budget');
  $('gb').style.width = (left / budget) * 100 + '%';
  $('go').disabled = !!isRunning;
}
$('gc').onclick = (x) => {
  const b = x.target.closest('button');
  if (!b || isRunning) return;
  const i = b.dataset.i;
  picked ^= 1 << i;
  renderCards();
  $('gc').children[i].focus({
    preventScroll: true,
  });
};
let wonLevels = {};
try {
  wonLevels = JSON.parse(localStorage.getItem('vw-won')) || {};
} catch (_) {}
function renderLevels() {
  renderPills(
    $('lvl'),
    [
      ['500', tr('Hard: half a million')],
      ['1000', tr('Medium: 1 million')],
      ['1500', tr('Easy: 1.5 million')],
    ].map(([v, t]) => [v, t + (wonLevels[v] ? ' ✓' : '')]),
    String(budget),
    (v) => {
      if (isRunning) return;
      budget = +v;
      findBestPick();
      picked = 0;
      attempts = [];
      $('gr2').hidden = $('gl').hidden = true;
      renderCards();
      renderLevels();
    },
  );
}
renderLevels();
$('mc').onclick = async () => {
  let ok = 1;
  try {
    await navigator.clipboard.writeText($('mem').textContent);
  } catch (_) {
    ok = 0;
    getSelection().selectAllChildren($('mem'));
  }
  $('mc').textContent = ok ? tr('Copied') : tr('Text selected, copy it yourself');
  setTimeout(() => ($('mc').textContent = tr('Copy the letter')), 2500);
};
function writeBoardLetter(m) {
  const a = fixes.filter((_, i) => (m >> i) & 1),
    o = fixes.filter((_, i) => !((m >> i) & 1)),
    H = o.filter((x) => scoreOf(riskById[x.id]) >= 15),
    M = o.filter((x) => scoreOf(riskById[x.id]) < 15),
    li = (l, f) => l.map((x) => '• ' + f(x)).join('\n');
  $('mem').textContent =
    `${tr('To: VoltWay Board of Directors')}
${tr('Subject: Information security budget')}

${tr('The available budget is ')}${formatPrice(budget)}${tr(', and we will spend ')}${totalCost(m) ? formatPrice(totalCost(m)) : tr('0 EGP')}.

` +
    (a.length
      ? `${tr('We will carry out:')}
${li(a, (x) => `${x.t} (${x.id})${tr(', |rtl')}${formatPrice(x.c)}`)}

`
      : '') +
    `${tr('The expected yearly loss drops from ')}${formatMoney(totalLoss(0))}${tr(' to ')}${formatMoney(totalLoss(m))}.

` +
    (H.length
      ? `${tr('We need your temporary approval for these high risks, with a dated plan:')}
${li(H, (x) => `${riskById[x.id].title} (${x.id})\u200f`)}

`
      : '') +
    (M.length
      ? `${tr('The risk owner accepts these in writing, with a reason:')}
${li(M, (x) => `${riskById[x.id].title} (${x.id})\u200f`)}

`
      : '') +
    tr('Prices and losses are estimates from the VoltWay budget game.');
}
new IntersectionObserver(
  (x) => document.querySelector('.pay').classList.toggle('stk', x[0].isIntersecting),
  {
    rootMargin: '0px 0px -170px 0px',
  },
).observe($('gc'));
$('gp').onclick = () => scrollToEl($('game'));
$('ga').onclick = () => scrollToEl($('game'));
$('g0').onclick = () => {
  picked = 0;
  renderCards();
  scrollToEl($('game'));
};
const eventRow = (x, i, m) => {
  const on = (m >> i) & 1;
  return `<li><span>${MONTHS[i + (i > 4 ? 2 : 1)]}</span><span>${x.ev}.<br><b class="${on ? 'ok' : 'no'}">${on ? tr('You were covered, so the loss is small') : tr('No protection in place')}</b> <button class="lk" data-r="${x.id}">${x.id}</button></span><b class="${on ? 'ok' : 'no'}">${formatMoney(on ? x.b : x.a)}</b></li>`;
};
function finishYear(m, shown) {
  const L = totalLoss(m),
    gap = L - totalLoss(bestPick),
    win = gap < 1,
    k = win ? 3 : gap <= 1e6 ? 2 : gap <= 3e6 ? 1 : 0;
  $('g1').textContent = shown
    ? tr('This is the best answer for this budget')
    : win
      ? tr('Well done, that’s the best possible result!')
      : tr('The year is over');
  $('gt').textContent = formatMoney(L);
  $('stars').setAttribute('aria-label', k + tr(' of 3 stars'));
  $('stars').innerHTML = stars(k);
  const un = budget - totalCost(m),
    w = fixes.map((x, i) => ({
      x,
      i,
      v: (x.a - x.b) / x.c,
    })),
    bad = w.filter((o) => (m >> o.i) & 1 && !((bestPick >> o.i) & 1)).sort((p, q) => p.v - q.v)[0],
    mis = w.filter((o) => !((m >> o.i) & 1) && (bestPick >> o.i) & 1).sort((p, q) => q.v - p.v)[0];
  $('gh').textContent = win
    ? `${shown ? '' : tr('Well done! That’s the best possible result. ')}${tr('You spent ')}${formatPrice(totalCost(m))}${tr(' and saved ')}${formatMoney(totalLoss(0) - L)}${tr('. The trick isn’t to buy the most expensive fix, it’s to buy what saves the most for each pound. That is exactly the risk treatment decision in the project.')}`
    : `${tr('You saved ')}${formatMoney(totalLoss(0) - L)}${tr(', but you could still save ')}${formatMoney(gap)}${tr(' more with the same budget. ')}` +
      (bad && attempts.length > 1
        ? `${tr('Hint: think again about ')}"${bad.x.t}"${tr('. Something else saves more for the same money.')}`
        : un >= 50 && mis && mis.x.c <= un
          ? `${tr('Hint: you still have ')}${formatPrice(un)}${tr(' unspent.')}`
          : tr('Hint: compare the price with the loss, don’t look at the loss alone.'));
  if (win && !shown) {
    wonLevels[budget] = 1;
    try {
      localStorage.setItem('vw-won', JSON.stringify(wonLevels));
    } catch (_) {}
    renderLevels();
  }
  writeBoardLetter(m);
  $('gw').hidden = win || attempts.length < 3;
  $('gx').hidden = false;
  isRunning = 0;
  renderCards();
  if (attempts.length) {
    $('gl').hidden = false;
    const mn = Math.min(...attempts);
    $('gy').innerHTML = attempts
      .map(
        (t, i) =>
          `<span>${tr('Try ')}${i + 1}</span><i class="${t == mn ? 'bst' : ''}" style="width:${(t / totalLoss(0)) * 100}%"></i><b>${formatMoney(t).replace(tr(' EGP'), '')}</b>`,
      )
      .join('');
  }
}
function runYear(m, shown) {
  isRunning = 1;
  renderCards();
  $('gr2').hidden = false;
  $('gx').hidden = true;
  $('g1').textContent = tr('The year is running...');
  $('ge').innerHTML = '';
  scrollToEl($('gr2'), 1);
  if (!shown) attempts.push(totalLoss(m));
  let i = 0;
  const st = () => {
    if (i < 9) {
      $('ge').insertAdjacentHTML('beforeend', eventRow(fixes[i], i, m));
      i++;
      reducedMotion ? st() : setTimeout(st, 420);
    } else {
      finishYear(m, shown);
      $('gx').scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };
  reducedMotion ? st() : setTimeout(st, 500);
}
$('go').onclick = () => {
  if (!isRunning) runYear(picked);
};
$('gw').onclick = () => {
  picked = bestPick;
  runYear(bestPick, 1);
};
renderCards();
