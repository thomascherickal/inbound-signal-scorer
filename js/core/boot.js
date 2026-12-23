/* ════ APPLICATION BOOT ════ */
function showResumeBanner(saved) {
  try {
    const parsed = JSON.parse(saved);
    if (!parsed || !parsed.sessions || parsed.sessions.length === 0) return;
    const last = parsed.sessions[parsed.sessions.length - 1];
    const dateStr = new Date(last.timestamp).toLocaleDateString();
    document.getElementById('resume-banner-msg').textContent =
      `You have a previous session saved from ${dateStr} with a composite score of ${last.composite}/100.`;
    document.getElementById('resume-banner').classList.remove('hidden');
  } catch (e) {
    console.error('Error parsing saved local storage data', e);
  }
}

function hideSplashScreen() {
  const splash = document.getElementById('splash-screen');
  splash.style.transition = 'opacity 0.5s ease';
  splash.style.opacity = '0';
  setTimeout(() => splash.remove(), 500);
}

function initKeyboardNavigation() {
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeReevalModal();
    closeHistoryDrawer();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  if (!isLocalStorageAvailable()) document.getElementById('ls-alert').classList.remove('hidden');

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) showResumeBanner(saved);

  loadData().catch((err) => {
    console.error(err);
    showToast('Could not load the scoring data. Please reload the page.', 10000);
  });
  setTimeout(hideSplashScreen, 1500);
  initKeyboardNavigation();
});
