// Animated attack stories. Each actor is [svg, positions, perMode, delay, effect];
// positions map a scene number to [x, y, opacity, scale] and hold until the next one.

const person = (top, skin, hair, sad) =>
  `<path d="M-64 0C-64 -52 -38 -72 0 -72S64 -52 64 0Z" fill="${top}"/><path d="M-20 -71L0 -46L20 -71Z" fill="#fff" opacity=".85"/><rect x="-13" y="-92" width="26" height="28" rx="10" fill="${skin}"/><circle cy="-118" r="35" fill="${skin}"/><path d="M-37 -116C-44 -168 44 -168 37 -116C30 -138 10 -143 -8 -141C-24 -139 -33 -131 -37 -116Z" fill="${hair}"/><g class="blk"><circle cx="-12" cy="-116" r="4" fill="#1a1817"/><circle cx="12" cy="-116" r="4" fill="#1a1817"/></g><path d="${sad ? 'M-10 -95Q0 -105 10 -95' : 'M-11 -102Q0 -91 11 -102'}" fill="none" stroke="#1a1817" stroke-width="3" stroke-linecap="round"/>${sad ? '<path d="M28 -134q8 12 0 15q-8 -3 0 -15Z" fill="#8fd3ff"/>' : ''}`;
const sara = (m) =>
  `<path d="M-44 -118C-50 -176 50 -176 44 -118C44 -92 54 -70 46 -50H-46C-54 -70 -44 -92 -44 -118Z" fill="#3a1c14"/>` +
  person('#a8552f', '#e0a583', '#3a1c14', m == 1) +
  (m == 2
    ? '<path d="M-19 -122H-5V-110H-19ZM5 -122H19V-110H5Z" fill="#e0a583"/><path d="M-18 -115Q-12 -109 -6 -115M6 -115Q12 -109 18 -115" fill="none" stroke="#1a1817" stroke-width="3" stroke-linecap="round"/>'
    : '');
const laptop = (c, t) =>
  `<path d="M-44 -44H44V0H-44Z" fill="${c}"/><path d="M-60 0H60L54 9H-54Z" fill="${c}"/>${t || ''}`;
const hood = `<ellipse cy="-90" rx="95" ry="95" fill="#ff5a3a" opacity=".13"/><path d="M-72 0C-72 -60 -50 -76 -41 -96C-60 -180 60 -180 41 -96C50 -76 72 -60 72 0Z" fill="#3a2a2a"/><path d="M-28 -90C-40 -152 40 -152 28 -90C16 -76 -16 -76 -28 -90Z" fill="#0b0c0c"/><g class="blk"><path d="M-18 -114L-4 -108L-18 -105ZM18 -114L4 -108L18 -105Z" fill="#ff6a45"/></g><g class="ty">${laptop('#555f5d', '<circle cy="-22" r="7" fill="#ff6a45"/>')}</g>`;
const mail = (bad) =>
  `<rect x="-38" y="-26" width="76" height="52" rx="6" fill="#fff6ea"/><path d="M-36 -23L0 6L36 -23" fill="none" stroke="#b58d70" stroke-width="4"/>${bad ? '<circle cx="34" cy="-24" r="14" fill="#e2452b"/><path d="M34 -32V-23M34 -18V-17" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' : ''}`;
const key = `<circle r="15" fill="none" stroke="#ffc35a" stroke-width="8"/><path d="M15 0H52M40 0V13M52 0V15" stroke="#ffc35a" stroke-width="8" stroke-linecap="round"/>`;
const lock = `<path d="M-11 -6V-16A11 11 0 0 1 11 -16V-6" fill="none" stroke="#fff" stroke-width="6"/><rect x="-19" y="-7" width="38" height="30" rx="6" fill="#e2452b"/><circle cy="7" r="4" fill="#fff"/>`;
const checkIcon = `<circle r="19" fill="#3fbf86"/><path d="M-9 0L-2 8L10 -7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  crossIcon = `<circle r="19" fill="#e2452b"/><path d="M-7 -7L7 7M7 -7L-7 7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
const shield = `<path d="M0 -62C20 -48 38 -44 54 -44C54 10 32 44 0 62C-32 44 -54 10 -54 -44C-38 -44 -20 -48 0 -62Z" fill="#3fbf86" stroke="#d9ffec" stroke-width="5"/><path d="M-22 0L-5 18L25 -18" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
const file = `<path d="M-20 -26H8L20 -14V26H-20Z" fill="#fff6ea"/><path d="M-10 -6H10M-10 4H10M-10 14H4" stroke="#b58d70" stroke-width="3"/>`;
const coin = `<circle r="15" fill="#ffc35a" stroke="#b9772a" stroke-width="3"/><circle r="8" fill="none" stroke="#b9772a" stroke-width="2.500"/>`;
const monitor = (c, t) =>
  `<rect x="-92" y="-66" width="184" height="124" rx="10" fill="#0b1110"/><rect x="-83" y="-57" width="166" height="106" rx="5" fill="${c}"/><path d="M-14 58H14L20 84H-20Z" fill="#0b1110"/><rect x="-44" y="82" width="88" height="8" rx="4" fill="#0b1110"/>${t || ''}`;
const phone = (c, t) =>
  `<rect x="-62" y="-112" width="124" height="224" rx="20" fill="#0b1110"/><rect x="-53" y="-98" width="106" height="196" rx="10" fill="${c}"/>${t || ''}`;
const label = (t, y, c = '#fff', z = 25) =>
    `<text y="${y}" fill="${c}" style="font-size:${z}px">${t}</text>`,
  bubble = (t, w, c = '#fff', k = '#16201f') =>
    `<rect x="${-w / 2}" y="-26" width="${w}" height="50" rx="22" fill="${c}"/>${label(t, 9, k, 22)}`;
const charger = (c) =>
  `<rect x="-13" y="-24" width="26" height="48" rx="6" fill="${c}"/><path d="M2 -14L-7 3H0L-2 14L7 -4H1Z" fill="#fff"/>`;
const room = (l, r, t) =>
  `<defs><linearGradient id="rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l[0]}"/><stop offset="1" stop-color="${l[1]}"/></linearGradient><linearGradient id="rr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.id}"/><stop offset="1" stop-color="${r.title}"/></linearGradient></defs><rect width="640" height="400" fill="url(#rr)"/><path d="M0 0H210L176 400H0Z" fill="url(#rl)"/><path d="M210 0L176 400" stroke="#fff" stroke-width="3" opacity=".25"/><path d="M0 344H640V400H0Z" fill="#000" opacity=".28"/><text x="88" y="388" fill="#ffb3a0" style="font-size:22px">${tr('Attacker')}</text><text x="${t[1]}" y="388" fill="#ffe2c6" style="font-size:22px">${t[0]}</text>`;
const ATTACKER_SIDE = ['#2a1514', '#4a211a'];
const files = [
    [268, 52],
    [348, 52],
    [428, 52],
    [508, 52],
  ],
  stationSpots = [...Array(20)].map((_, i) => [392 + (i % 5) * 52, 66 + ((i / 5) | 0) * 72]);
const STORIES = [
  {
    n: tr('The fake email'),
    id: 'R-003',
    c: ['6.3', '6.8', '8.7', '8.13'],
    bg: room(ATTACKER_SIDE, ['#1f4341', '#6b4029'], [tr('Company'), 420]),
    t: [
      [tr('9:10 AM'), tr('9:14 AM'), tr('9:15 AM'), tr('9:40 AM'), tr('3 days later')],
      [tr('9:10 AM'), tr('9:14 AM'), tr('9:15 AM'), tr('9:40 AM'), tr('End of day')],
    ],
    u: [
      `${tr('The attacker sends Ahmed an email that looks like it’s from his bank: ')}"${tr('Your account will be closed')}".`,
      tr('Ahmed panics and clicks the link without checking the address.'),
      tr('In seconds, the malware locks the company’s files one after another.'),
      `${tr('The screen turns red: ')}"${tr('Pay to get your files back')}"${tr('. All work stops.')}`,
      tr('3 days of downtime. No one had ever tested the backup, and it turned out not to work.'),
    ],
    s: [
      tr('The attacker sends Ahmed the same email.'),
      `${tr('Ahmed has been trained: he sees the address is odd and presses ')}"${tr('Report|verb')}".`,
      tr('IT removes the email from every employee’s inbox.'),
      tr('The files are safe, and a tested backup is ready if anything goes wrong.'),
      tr('Work never stopped, and now the whole team knows what that email looks like.'),
    ],
    a: [
      [
        hood,
        {
          0: [88, 344, 1, 0.86],
        },
      ],
      ...files.map((f) => [
        file,
        {
          0: [...f, 1],
        },
      ]),
      [
        monitor(
          '#e9f3ef',
          label(tr('Inbox'), -28, '#16201f', 20) +
            '<path d="M-64 -6H64M-64 12H64M-64 30H20" stroke="#9db5ae" stroke-width="6" stroke-linecap="round"/>',
        ),
        {
          0: [330, 212, 1],
        },
      ],
      [
        person('#2f7d76', '#e3a982', '#2a1a14'),
        {
          0: [534, 344, 1, 0.95],
        },
        {
          u: {
            0: [534, 344, 1, 0.95],
            3: [534, 344, 0, 0.95],
          },
        },
      ],
      [
        person('#2f7d76', '#e3a982', '#2a1a14', 1),
        {
          0: [534, 344, 0, 0.95],
        },
        {
          u: {
            0: [534, 344, 0, 0.95],
            3: [534, 344, 1, 0.95],
          },
        },
      ],
      [
        mail(1),
        {
          0: [88, 250, 0, 0.5],
          1: [330, 212, 1, 1.15],
        },
        {
          u: {
            0: [88, 250, 0, 0.5],
            1: [330, 212, 1, 1.15],
            2: [330, 212, 1, 1.6],
            3: [330, 212, 0, 2],
          },
          s: {
            0: [88, 250, 0, 0.5],
            1: [330, 212, 1, 1.15],
            2: [330, 212, 1, 1.3],
            3: [88, 130, 0, 0.4],
          },
        },
      ],
      [
        '<path d="M0 0L0 34L9 26L16 40L23 37L16 23H28Z" fill="#fff" stroke="#16201f" stroke-width="3"/>',
        {
          0: [560, 250, 0],
          2: [345, 222, 1],
          3: [345, 222, 0],
        },
      ],
      [
        bubble(tr('Report|verb'), 92, '#3fbf86', '#fff'),
        {
          0: [330, 290, 0],
        },
        {
          s: {
            0: [330, 300, 0],
            2: [330, 268, 1],
            3: [330, 268, 0],
          },
        },
      ],
      ...files.map((f, i) => [
        lock,
        {
          0: [330, 212, 0],
        },
        {
          u: {
            0: [330, 212, 0, 0.5],
            3: [f[0], f[1] + 4, 1, 1.15],
          },
        },
        i * 0.45,
      ]),
      ...files.map((f, i) => [
        checkIcon,
        {
          0: [...f, 0, 0.3],
        },
        {
          s: {
            0: [...f, 0, 0.3],
            4: [f[0] + 16, f[1] + 18, 1, 0.8],
          },
        },
        i * 0.2,
      ]),
      [
        monitor(
          '#b3261a',
          '<g class="pul">' +
            label(tr('Files locked'), -14, '#fff', 22) +
            '</g>' +
            label(tr('Pay the ransom'), 22, '#ffd9cf', 20),
        ),
        {
          0: [330, 212, 0],
        },
        {
          u: {
            0: [330, 212, 0],
            4: [330, 212, 1],
          },
        },
        0,
        'shk',
      ],
      [
        shield,
        {
          0: [330, 210, 0, 0.3],
        },
        {
          s: {
            0: [330, 210, 0, 0.3],
            3: [404, 262, 1, 0.62],
          },
        },
      ],
    ],
  },
  {
    n: tr('The stolen password'),
    id: 'R-001',
    c: ['5.17', '8.5', '8.15'],
    bg: room(ATTACKER_SIDE, ['#16302f', '#4f3324'], [tr('Customer Sara'), 540]),
    t: [
      [tr('11:00 PM'), tr('2:05 AM'), tr('2:06 AM'), tr('2:10 AM'), tr('8:00 AM')],
      [tr('11:00 PM'), tr('2:05 AM'), tr('2:06 AM'), tr('2:07 AM'), tr('8:00 AM')],
    ],
    u: [
      tr(
        'Sara uses the same password everywhere. Another site was hacked, and the attacker got it.',
      ),
      tr('At 2 a.m. he tries it on the VoltWay app.'),
      tr('The app asks for nothing but the password, so it opens right away.'),
      tr('He charges his car on Sara’s account and sees her address and trips.'),
      tr('Sara wakes up to a bill that isn’t hers. The same trick worked on other customers.'),
    ],
    s: [
      tr('Same start: Sara’s password was stolen from another site.'),
      tr('At 2 a.m. he tries it on the VoltWay app.'),
      `${tr('The app asks Sara: ')}"${tr('Is this you?')}"${tr('. She presses ')}"${tr('No|short')}".`,
      tr('The attacker has the password, but without Sara’s phone he can’t get in.'),
      tr('Sara changes her password, and the team sees the attempt in the logs.'),
    ],
    a: [
      [
        hood,
        {
          0: [88, 344, 1, 0.86],
        },
      ],
      [
        phone(
          '#e9f3ef',
          label('VoltWay', -58, '#16201f', 22) +
            '<rect x="-42" y="-30" width="84" height="26" rx="8" fill="#cfdcd7"/><rect x="-42" y="8" width="84" height="26" rx="8" fill="#cfdcd7"/><rect x="-42" y="48" width="84" height="30" rx="15" fill="#ff9a52"/>',
        ),
        {
          0: [320, 192, 1],
        },
      ],
      [
        '<g fill="#16201f"><circle cx="-27" r="5"/><circle cx="-9" r="5"/><circle cx="9" r="5"/><circle cx="27" r="5"/></g>',
        {
          0: [320, 213, 0],
          2: [320, 213, 1],
          3: [320, 213, 0],
        },
        0,
        0.9,
      ],
      [
        sara(0),
        {
          0: [540, 344, 1, 0.95],
          2: [540, 344, 0, 0.95],
          3: [540, 344, 1, 0.95],
        },
        {
          u: {
            0: [540, 344, 1, 0.95],
            2: [540, 344, 0, 0.95],
          },
        },
      ],
      [
        sara(2),
        {
          0: [540, 344, 0, 0.95],
          2: [540, 344, 1, 0.95],
          3: [540, 344, 0, 0.95],
        },
        {
          u: {
            0: [540, 344, 0, 0.95],
            2: [540, 344, 1, 0.95],
            5: [540, 344, 0, 0.95],
          },
        },
      ],
      [
        bubble(tr('Asleep'), 100, '#2b4442', '#fff'),
        {
          0: [540, 170, 0],
          2: [540, 170, 1],
          3: [540, 150, 0],
        },
        {
          u: {
            0: [540, 170, 0],
            2: [540, 170, 1],
            5: [540, 150, 0],
          },
        },
      ],
      [
        sara(1),
        {
          0: [540, 344, 0, 0.95],
        },
        {
          u: {
            0: [540, 344, 0, 0.95],
            5: [540, 344, 1, 0.95],
          },
        },
      ],
      [
        bubble(tr('Another site'), 172, '#fff6ea'),
        {
          0: [300, 40, 0],
          1: [300, 44, 1],
          2: [300, 20, 0],
        },
      ],
      [
        key,
        {
          0: [540, 210, 0, 0.8],
          1: [84, 128, 1, 1],
          2: [290, 192, 1, 0.8],
          3: [290, 192, 0, 0.6],
        },
        0,
        0.3,
      ],
      [
        phone(
          '#3a1512',
          label(tr('Hi Sara'), -52, '#fff', 21) +
            label(tr('Credit: 900'), -14, '#ffd9cf', 17) +
            label(tr('Trips'), 18, '#ffd9cf', 17) +
            label(tr('Address'), 50, '#ffd9cf', 17),
        ),
        {
          0: [320, 192, 0],
        },
        {
          u: {
            0: [320, 192, 0],
            3: [320, 192, 1],
          },
        },
      ],
      [
        bubble(tr('Is this you?'), 212),
        {
          0: [340, 120, 0, 0.4],
        },
        {
          s: {
            0: [340, 130, 0, 0.4],
            3: [512, 100, 1],
            4: [512, 90, 0],
          },
        },
      ],
      [
        bubble(tr('No|short'), 76, '#e2452b', '#fff'),
        {
          0: [540, 200, 0],
        },
        {
          s: {
            0: [540, 210, 0],
            3: [540, 158, 1],
            4: [350, 192, 0],
          },
        },
        1.5,
      ],
      [
        phone(
          '#1d3a30',
          `<g transform="translate(0 -24)">${crossIcon}</g>` +
            label(tr('Login'), 34, '#fff', 22) +
            label(tr('blocked'), 62, '#fff', 22),
        ),
        {
          0: [320, 192, 0],
        },
        {
          s: {
            0: [320, 192, 0],
            4: [320, 192, 1],
          },
        },
        0,
        'shk',
      ],
      [
        '<use href="#cr"/><use href="#whs"/>',
        {
          0: [-260, 262, 0, 0.31],
        },
        {
          u: {
            0: [-260, 262, 0, 0.31],
            4: [14, 262, 1, 0.31],
          },
        },
      ],
      ...[0, 1, 2, 3, 4].map((i) => [
        coin,
        {
          0: [540, 250, 0],
        },
        {
          u: {
            0: [540, 250, 0],
            4: [130 + i * 14, 250 - i * 9, 1],
          },
        },
        0.5 + i * 0.35,
      ]),
      [
        shield,
        {
          0: [540, 190, 0, 0.3],
        },
        {
          s: {
            0: [540, 190, 0, 0.3],
            5: [446, 268, 1, 0.62],
          },
        },
      ],
    ],
  },
  {
    n: tr('Stations go down'),
    id: 'R-015',
    c: ['8.2', '5.17', '8.22', '8.15'],
    bg: room(ATTACKER_SIDE, ['#14302f', '#2f2a24'], [tr('20 charging stations'), 496]),
    t: [
      [tr('4:00 PM'), tr('6:30 PM'), tr('6:31 PM'), tr('6:45 PM'), tr('Next day')],
      [tr('4:00 PM'), tr('6:30 PM'), tr('6:31 PM'), tr('6:45 PM'), tr('Next day')],
    ],
    u: [
      tr('All the technicians use the same password for the stations. One of them had it stolen.'),
      tr('The attacker uses it to enter the remote maintenance system.'),
      tr('That password opens everything, so he shuts down the stations one by one.'),
      tr('All 20 stations are down at rush hour, and drivers can’t charge.'),
      tr('No one knows who got in, because every technician uses the same account.'),
    ],
    s: [
      tr(
        'Each technician now has a named account and a code on their phone. One password gets stolen.',
      ),
      tr('The attacker tries it on the maintenance system.'),
      tr('The system asks for the code and an open maintenance ticket. Access denied.'),
      tr('All 20 stations keep working, and drivers are charging.'),
      tr('The log shows exactly which account was stolen. It’s locked within a minute.'),
    ],
    a: [
      [
        hood,
        {
          0: [88, 344, 1, 0.86],
        },
      ],
      ...stationSpots.map((p) => [
        `<path d="M${266 - p[0]} ${190 - p[1]}L0 0" stroke="#fff" opacity=".1" stroke-width="2"/>`,
        {
          0: [...p, 1],
        },
      ]),
      [
        '<rect x="-44" y="-62" width="88" height="124" rx="12" fill="#cfdcd7"/><path d="M-30 -42H30M-30 -14H30M-30 14H30" stroke="#16201f" stroke-width="15" stroke-linecap="round"/><g class="pul" fill="#3fbf86"><circle cx="26" cy="-42" r="4"/><circle cx="26" cy="-14" r="4"/><circle cx="26" cy="14" r="4"/></g>' +
          label(tr('Service'), 48, '#16201f', 19),
        {
          0: [266, 190, 1],
        },
      ],
      ...stationSpots.map((p) => [
        charger('#3fbf86'),
        {
          0: [...p, 1],
        },
      ]),
      ...stationSpots.map((p, i) => [
        charger('#e2452b') + `<g transform="translate(13 -22) scale(.55)">${crossIcon}</g>`,
        {
          0: [...p, 0, 0.6],
        },
        {
          u: {
            0: [...p, 0, 0.6],
            3: [...p, 1, 1.08],
          },
        },
        0.3 + i * 0.17,
      ]),
      [
        key,
        {
          0: [266, 90, 0, 0.7],
          1: [84, 128, 1, 1],
          2: [240, 190, 1, 0.8],
          3: [240, 190, 0, 0.5],
        },
        {
          s: {
            0: [266, 90, 0, 0.7],
            1: [84, 128, 1, 1],
            2: [216, 190, 1, 0.8],
            3: [120, 372, 0, 0.5],
          },
        },
        0.3,
      ],
      [
        '<path class="dsh" d="M0 0H92" stroke="#ff6a45" stroke-width="6"/>',
        {
          0: [136, 200, 0],
        },
        {
          u: {
            0: [136, 200, 0],
            2: [130, 206, 1],
            5: [130, 206, 0],
          },
          s: {
            0: [136, 200, 0],
            2: [130, 206, 1],
            3: [130, 206, 0],
          },
        },
      ],
      [
        '<use href="#cr"/><use href="#whs"/>',
        {
          0: [-300, 276, 0, 0.3],
        },
        {
          u: {
            0: [700, 276, 0, 0.3],
            4: [196, 276, 1, 0.3],
          },
          s: {
            0: [700, 276, 0, 0.3],
            4: [196, 276, 1, 0.3],
          },
        },
      ],
      [
        bubble(tr('Station down!'), 196, '#e2452b', '#fff'),
        {
          0: [300, 268, 0],
        },
        {
          u: {
            0: [300, 268, 0, 0.4],
            4: [286, 276, 1, 0.85],
          },
        },
        1,
      ],
      [
        bubble(tr('Charging'), 128, '#3fbf86', '#fff'),
        {
          0: [300, 268, 0],
        },
        {
          s: {
            0: [300, 268, 0, 0.4],
            4: [286, 276, 1, 0.85],
          },
        },
        1,
      ],
      [
        shield,
        {
          0: [266, 186, 0, 0.3],
        },
        {
          s: {
            0: [266, 186, 0, 0.3],
            3: [266, 180, 1, 0.85],
          },
        },
      ],
      [
        bubble(tr('Who got in?'), 172, '#fff6ea'),
        {
          0: [266, 90, 0],
        },
        {
          u: {
            0: [266, 90, 0],
            5: [266, 92, 1],
          },
        },
      ],
    ],
  },
];
const player = {
    i: 0,
    m: 'u',
    n: 0,
    play: false,
    tm: 0,
  },
  SCENE_MS = [5600, 4800, 5200, 5400, 5600];
let lossTimer = 0,
  lossShown = 0;
function placeActor(g, k, n) {
  let v = k[0];
  for (const q in k) if (+q <= n) v = k[q];
  g.style.transform = `translate(${v[0]}px,${v[1]}px) scale(${v[3] || 1})`;
  g.style.opacity = v[2];
}
function buildScene() {
  const y = STORIES[player.i];
  $('sv').setAttribute('aria-label', tr('Story: ') + y.n);
  $('sv').innerHTML =
    y.bg +
    y.a
      .map((x) => `<g class="a" style="transition-delay:${x[3] || 0}s"><g>${x[0]}</g></g>`)
      .join('');
  $('sw').classList.add('cut');
  y.a.forEach((x, i) =>
    placeActor($('sv').querySelectorAll('.a')[i], (x[2] && x[2][player.m]) || x[1], 0),
  );
  $('sv').getBoundingClientRect();
  $('sw').classList.remove('cut');
}
function countLoss(to) {
  clearInterval(lossTimer);
  const f = lossShown,
    t0 = Date.now(),
    put = (v) => {
      lossShown = v;
      $('sl').textContent = v
        ? v >= 1e6
          ? tr('1 million+ EGP')
          : Math.round(v / 1e3) + tr(',000 EGP')
        : tr('0 EGP');
    };
  if (reducedMotion || to <= f) return put(to);
  lossTimer = setInterval(() => {
    if (!player.play && player.n < 5) return (clearInterval(lossTimer), put(to));
    const k = Math.min(1, (Date.now() - t0) / 2600);
    put(f + (to - f) * k);
    if (k == 1) clearInterval(lossTimer);
  }, 60);
}
function goToScene(n, cut) {
  const y = STORIES[player.i];
  player.n = n;
  if (cut) $('sw').classList.add('cut');
  const gs = $('sv').querySelectorAll('.a');
  y.a.forEach((x, i) => {
    const k = (x[2] && x[2][player.m]) || x[1];
    placeActor(gs[i], k, n);
    const c = x[4];
    if (c) {
      gs[i].firstChild.classList.remove(c);
      if (k[n]) {
        gs[i].getBoundingClientRect();
        gs[i].firstChild.classList.add(c);
      }
    }
  });
  if (cut) {
    $('sv').getBoundingClientRect();
    $('sw').classList.remove('cut');
  }
  const bad = player.m == 'u';
  $('sw').classList.toggle('hot', bad && n > 2);
  $('sc1').textContent = y.t[bad ? 0 : 1][n - 1];
  $('sp').innerHTML = `<span>${y[player.m][n - 1]}</span>`;
  countLoss(bad ? [0, 0, 15e4, 6e5, 1e6][n - 1] : 0);
  $('sgs').innerHTML = [1, 2, 3, 4, 5]
    .map(
      (i) =>
        `<button data-n="${i}" aria-label="${tr('Scene ')}${i}" ${i == n ? 'aria-current="step"' : ''}><i class="${i < n ? 'dn' : i == n ? 'on' : ''}" style="--t:${SCENE_MS[i - 1]}ms"><u></u></i></button>`,
    )
    .join('');
  renderEnding();
  scheduleNext();
}
function scheduleNext() {
  clearTimeout(player.tm);
  $('sw').classList.toggle('ps', !player.play && player.n < 5);
  $('sb').textContent = player.play ? tr('Pause') : player.n == 5 ? tr('Replay') : tr('Continue');
  if (player.play)
    player.tm = setTimeout(
      () => {
        if (player.n < 5) goToScene(player.n + 1);
        else {
          player.play = false;
          scheduleNext();
          renderEnding();
        }
      },
      SCENE_MS[player.n - 1],
    );
}
function renderEnding() {
  const y = STORIES[player.i],
    end = player.n == 5,
    bad = player.m == 'u';
  $('se').hidden = !end;
  if (end)
    $('se').innerHTML =
      `<h2>${bad ? tr('What would have stopped it?') : tr('What made the difference?')}</h2><p>${bad ? tr('These controls are in the project plan, and VoltWay hasn’t finished them yet:') : tr('Same attacker, same start, but these controls were working. The risk drops a lot, though it never reaches zero.')}</p>${controlLinks(y.c)}<div class="row">${bad ? `<button class="b p" data-go="s">${tr('Replay with protection')}</button>` : player.i < 2 ? `<button class="b p" data-next="${player.i + 1}">${tr('Next story: ')}${STORIES[player.i + 1].n}</button>` : `<a class="b p" href="#breach">${tr('Your turn: play the breach challenge')}</a>`}<button class="b" data-r="${y.id}">${tr('Risk details ')}${y.id}</button></div>`;
}
function renderStoryTabs() {
  renderPills(
    $('st1'),
    STORIES.map((y, i) => [String(i), y.n]),
    String(player.i),
    (v) => playStory(+v, 'u'),
  );
  renderPills(
    $('st2'),
    [
      ['u', tr('No protection')],
      ['s', tr('Protected')],
    ],
    player.m,
    (v) => playStory(player.i, v),
  );
}
function playStory(i, m) {
  player.i = i;
  player.m = m;
  player.play = !reducedMotion;
  lossShown = 0;
  renderStoryTabs();
  buildScene();
  goToScene(1);
}
$('sb').onclick = () => {
  if (player.n == 5 && !player.play) return playStory(player.i, player.m);
  player.play = !player.play;
  if (player.play && reducedMotion) {
    player.play = false;
    return goToScene(Math.min(5, player.n + 1));
  }
  scheduleNext();
};
$('sgs').onclick = (x) => {
  const b = x.target.closest('button');
  if (b) goToScene(+b.dataset.n, 1);
};
$('se').onclick = (x) => {
  const b = x.target.closest('button');
  if (!b) return;
  if (b.dataset.go) playStory(player.i, 's');
  else if (b.dataset.next) playStory(+b.dataset.next, 'u');
  else return;
  $('sw').scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
};
function onStoryView(on) {
  if (on) {
    if (!player.n) playStory(saved.story || 0, saved.mode || 'u');
  } else if (player.play) {
    player.play = false;
    scheduleNext();
  }
}
