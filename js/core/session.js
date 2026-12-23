/* ════ SESSION RESUME AND RESET ════ */
function resumePreviousSession() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  state = JSON.parse(saved);
  document.getElementById('resume-banner').classList.add('hidden');
  handleProfileSelect(state.profile);
  if (state.copilotGenerated) renderCopilotResults();
  transitionScreen(2);
}

function resetStateAndNew() {
  localStorage.removeItem(STORAGE_KEY);
  state = createState();
  document.getElementById('resume-banner').classList.add('hidden');

  document.getElementById('copilot-results').classList.add('hidden');
  document.getElementById('select-role').value = '';

  document.querySelectorAll('.profile-card').forEach((c) => c.classList.remove('selected'));
  document.getElementById('btn-begin-assessment').disabled = true;

  showToast('Session reset. Starting fresh.');
  transitionScreen(0);
}
