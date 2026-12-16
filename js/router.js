// Hash router. Each <section id="v-NAME"> in index.html is one page, opened with #NAME.

const VIEWS = [
  'home',
  'stories',
  'breach',
  'control',
  'project',
  'company',
  'risks',
  'controls',
  'ready',
  'plan',
];
function showView(f) {
  const h = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  VIEWS.forEach((v) => ($('v-' + v).hidden = v != h));
  document.body.classList.toggle('in', h != 'home');
  document.querySelectorAll('nav a').forEach((a) => {
    const on = a.hash == (['home', 'stories', 'breach', 'control'].includes(h) ? '#' + h : '#project');
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  onStoryView(h == 'stories');
  onControlView(h == 'control');
  if (f) {
    scrollTo(0, 0);
    $('v-' + h)
      .querySelector('h1')
      .focus({
        preventScroll: true,
      });
  }
}
let pendingJump = '';
onhashchange = () => {
  showView(1);
  if (pendingJump) {
    const d = $(pendingJump);
    pendingJump = '';
    if (d) {
      d.open = true;
      d.scrollIntoView({
        block: 'start',
      });
      d.querySelector('summary').focus({
        preventScroll: true,
      });
    }
  }
};
document.addEventListener('click', (x) => {
  const b = x.target.closest('[data-c],[data-r]');
  if (!b) return;
  const c = b.dataset.c;
  if (c) {
    $('cq').value = '';
    $('ct').value = '';
    statusFilter = '';
    renderControls();
  } else {
    $('rq').value = '';
    $('rc').value = '';
    levelFilter = cellFilter = '';
    renderRisks();
  }
  pendingJump = c ? 'c-' + c : 'r-' + b.dataset.r;
  const t = c ? '#controls' : '#risks';
  if (location.hash == t) onhashchange();
  else location.hash = t;
});
