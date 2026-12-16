// 72-hour breach challenge.
// A choice is [text, hours, loss in thousands of EGP, feedback, isRight, neverReported].

const DECISIONS = [
  [
    tr('It’s 2 a.m. You get an alert: someone is downloading the customer database.'),
    '5.26',
    [
      [
        tr('Wait until the team arrives in the morning'),
        7,
        1000,
        tr('The attacker kept downloading data for 7 more hours.'),
      ],
      [
        tr('Isolate the server and lock the suspicious account'),
        1,
        50,
        tr('You stopped the theft quickly and the evidence is still there.'),
        1,
      ],
      [
        tr('Shut down every server and wipe them'),
        3,
        500,
        tr('The theft stopped, but all 20 stations went down and the evidence is gone.'),
      ],
    ],
  ],
  [
    tr('The theft has stopped. Who needs to know now?'),
    '5.24',
    [
      [
        tr('No one, until I’m 100% sure'),
        12,
        300,
        tr('You lost 12 hours while the clock kept running.'),
      ],
      [
        tr('Post it in the whole company’s group chat'),
        1,
        250,
        tr('The news leaked before you understood what happened.'),
      ],
      [
        tr('The CISO, management and the legal team'),
        1,
        0,
        tr('Everyone knew their role and got to work.'),
        1,
      ],
    ],
  ],
  [
    tr('The engineer wants to start fixing. What do you say?'),
    '5.28',
    [
      [
        tr('Save a copy of the logs first, then fix it'),
        4,
        50,
        tr('Now you have evidence that shows exactly what happened.'),
        1,
      ],
      [
        tr('Fix it fast, the logs don’t matter'),
        2,
        300,
        tr('The logs were wiped, and no one knows what the attacker took.'),
      ],
      [
        tr('Touch nothing until an investigation firm arrives'),
        30,
        400,
        tr('You waited 30 hours with the hole still open.'),
      ],
    ],
  ],
  [
    tr(
      'It turns out 4,000 customers’ data was stolen. Do you report it to the Data Protection Center?',
    ),
    '5.5',
    [
      [
        tr('Once the investigation is completely finished'),
        40,
        300,
        tr('The investigation dragged on, and the deadline doesn’t wait.'),
      ],
      [
        tr('No, maybe no one will notice'),
        0,
        1500,
        tr('It came out later, and the penalty was bigger.'),
        0,
        1,
      ],
      [
        tr('Yes, now, with what we know for sure'),
        5,
        0,
        tr('You reported it, and your legal position is stronger.'),
        1,
      ],
    ],
  ],
  [
    tr('What do you tell customers?'),
    '5.34',
    [
      [
        tr('What was stolen and what to do, within 3 working days'),
        0,
        0,
        tr('Customers changed their passwords, and most stayed with you.'),
        1,
      ],
      [
        tr('There was a small issue and it’s fixed'),
        0,
        600,
        tr('Customers learned the truth elsewhere and were even angrier.'),
      ],
      [
        tr('Nothing, so we don’t scare them'),
        0,
        1000,
        tr('Accounts were stolen with the old passwords, and this also breaks the law.'),
      ],
    ],
  ],
  [
    tr('The incident is over. What next?'),
    '5.27',
    [
      [tr('Go back to normal work'), 0, 700, tr('The same hole was used again two months later.')],
      [
        tr('Review what happened, fix the cause and test the plan'),
        0,
        100,
        tr('Next time you’ll be faster.'),
        1,
      ],
      [
        tr('Punish the employee who slipped up and close the case'),
        0,
        500,
        tr('Staff became afraid to report, and the cause is still there.'),
      ],
    ],
  ],
];
let breach;
const moneyOrZero = (n) => (n ? formatMoney(n * 1e3) : tr('0 EGP'));
function renderClock() {
  const { h, rep, lost } = breach,
    l = 72 - h;
  $('k1').textContent = rep == null ? tr('Time left to report') : tr('Report|noun');
  $('k2').textContent =
    rep == null
      ? l > 0
        ? l + tr(' hours')
        : tr('Deadline passed')
      : rep < 0
        ? tr('Never sent')
        : `${tr('After ')}${rep}${tr(' hours')}`;
  $('k2').className = 'n' + ((rep < 0 && rep != null) || (rep ?? h) > 72 ? ' bad' : '');
  $('k3').style.width = (Math.max(0, 72 - (rep == null ? h : rep < 0 ? 72 : rep)) / 72) * 100 + '%';
  $('k4').textContent = moneyOrZero(lost);
}
function askDecision(f) {
  const [t, c, o] = DECISIONS[breach.i];
  $('bq').innerHTML =
    `<p>${tr('Decision ')}${breach.i + 1}${tr(' of 6')}</p><h2 id="bh" tabindex="-1">${t}</h2><div class="op">${o.map((x, i) => `<button data-o="${i}">${x[0]}</button>`).join('')}</div><div id="bf" tabindex="-1" aria-live="polite"></div>`;
  renderClock();
  if (f)
    $('bh').focus({
      preventScroll: true,
    });
}
function startBreach(f) {
  breach = {
    i: 0,
    h: 0,
    rep: null,
    lost: 0,
    ok: 0,
    log: [],
  };
  askDecision(f);
}
function finishBreach() {
  const k = breach.ok == 6 ? 3 : breach.ok > 3 ? 2 : breach.ok > 1 ? 1 : 0;
  $('bq').innerHTML =
    `<h2 id="bh" tabindex="-1">${breach.ok == 6 ? tr('Well done! Every decision was right.') : `${breach.ok}${tr(' of 6 decisions right')}`}</h2><div class="strs" role="img" aria-label="${k}${tr(' of 3 stars')}">${stars(k)}</div><p>${breach.rep < 0 ? tr('You never reported to the Center, which breaks the law.') : breach.rep > 72 ? `${tr('You reported after ')}${breach.rep}${tr(' hours. The deadline had passed, so a 1 million EGP fine was added.')}` : `${tr('You reported after ')}${breach.rep}${tr(' hours, within the deadline.')}`}${tr(' You lost ')}${moneyOrZero(breach.lost)}${tr(', ')}${breach.ok == 6 ? tr('the lowest possible loss') : tr('and the lowest possible is ') + moneyOrZero(200)}.</p>${breach.log.length ? `<div><span class="lb">${tr('Review these controls before you try again')}</span>${controlLinks(breach.log)}</div>` : `<p>${tr('That’s why the company needs a written, tested plan before a breach happens, not after.')}</p>`}<div class="row"><button class="b p" data-again>${tr('Try again')}</button><a class="b" href="#home">${tr('Budget game')}</a></div>`;
  renderClock();
  $('bh').focus({
    preventScroll: true,
  });
}
$('bq').onclick = (x) => {
  const b = x.target.closest('button');
  if (!b) return;
  if ('again' in b.dataset) return startBreach(1);
  if ('nxt' in b.dataset) {
    breach.i++;
    return breach.i < 6 ? askDecision(1) : finishBreach();
  }
  if (!b.dataset.o) return;
  const [, c, o] = DECISIONS[breach.i],
    v = o[b.dataset.o];
  breach.h += v[1];
  breach.lost += v[2];
  if (v[4]) breach.ok++;
  else breach.log.push(c);
  if (breach.i == 3) {
    breach.rep = v[5] ? -1 : breach.h;
    if (breach.rep > 72) breach.lost += 1000;
  }
  document.querySelectorAll('#bq .op button').forEach((e2, i) => {
    e2.disabled = true;
    if (o[i][4]) e2.classList.add('y');
    else if (i == b.dataset.o) e2.classList.add('x');
  });
  $('bf').innerHTML =
    `<p><b>${v[4] ? tr('Right decision.') : tr('Not the best decision.')}</b> ${v[3]} ${v[1] ? `${tr('It took ')}${v[1] == 1 ? tr('1 hour') : v[1] + (v[1] < 11 ? tr(' hours|few') : tr(' hours'))}${tr(' and ')}` : lang == 'en' ? 'It ' : ''}${v[2] ? tr('cost you ') + moneyOrZero(v[2]) : tr('cost nothing')}.</p><p style="margin:6px 0 14px">${tr('ISO control: ')}${c} ${escapeHtml(controlById[c].title)}${tr('. Status at VoltWay: ')}${STATUS[controlById[c].status][0]}.</p><button class="b p" data-nxt>${breach.i < 5 ? tr('Next decision') : tr('See the result')}</button>`;
  renderClock();
  $('bf').focus({
    preventScroll: true,
  });
  $('bf').scrollIntoView({
    block: 'nearest',
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
};
