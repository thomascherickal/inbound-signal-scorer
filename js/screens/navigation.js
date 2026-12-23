/* ════ SCREEN TRANSITIONS AND PROFILE SELECTION ════ */
const SCREEN_RENDERERS = { 1: () => renderScreen1Pillars(), 2: () => renderScreen2Dashboard(), 3: () => renderScreen3Actions() };

function transitionScreen(screenIndex) {
  document.querySelectorAll('.screen-section').forEach((sec) => sec.classList.add('hidden'));
  const dest = document.getElementById(`screen-${screenIndex}`);
  if (dest) dest.classList.remove('hidden');

  // Top bar is only visible from Screen 1 onwards
  document.getElementById('main-top-bar').classList.toggle('hidden', screenIndex <= 0);
  if (screenIndex > 0) updateTopBar();

  // Floating score bubble only on Screen 1
  document.getElementById('floating-score-bubble').classList.toggle('hidden', screenIndex !== 1);
  if (screenIndex === 1) updateFloatingBubble();

  const render = SCREEN_RENDERERS[screenIndex];
  if (render) render();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleProfileSelect(profileKey) {
  state.profile = profileKey;
  saveStateToLocal();
  syncProfileControls(profileKey);

  document.getElementById('select-profile-dashboard').value = profileKey;

  // Dynamically vary the content calendar as choices are made
  if (state.targetRole && state.copilotGenerated) renderCopilotResults();
}
