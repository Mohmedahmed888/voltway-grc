// Start everything once all the files are loaded.

startBreach(0);
renderRisks();
renderControls();
showView(0);
const langButton = document.getElementById('lang');
langButton.textContent = lang === 'ar' ? 'English' : 'عربي';
langButton.lang = lang === 'ar' ? 'en' : 'ar';
langButton.onclick = () => {
  const next = lang === 'ar' ? 'en' : 'ar';
  store.set('vw-lang', next);
  try {
    sessionStorage.setItem(
      'vw-progress',
      JSON.stringify({ budget, pick: picked, tries: attempts, story: player.i, mode: player.m }),
    );
  } catch (_) {}
  const url = new URL(location.href);
  url.searchParams.set('lang', next);
  location.replace(url);
};
