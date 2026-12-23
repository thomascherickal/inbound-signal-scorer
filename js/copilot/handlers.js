/* ════ ROLE AND LEVEL SELECTION HANDLERS ════ */
const levelLabel = (key) => key.charAt(0).toUpperCase() + key.slice(1);

/** Highlight a profile card and enable the begin button for `profileKey`. */
function syncProfileControls(profileKey) {
  document.querySelectorAll('.profile-card').forEach((c) => c.classList.remove('selected'));
  const cardEl = document.getElementById(`card-${profileKey}`);
  if (cardEl) cardEl.classList.add('selected');

  const startBtn = document.getElementById('btn-begin-assessment');
  startBtn.disabled = false;
  startBtn.textContent = `Begin Assessment as ${levelLabel(profileKey)} →`;
}

function regenerateCopilotPosts(role) {
  state.copilotPosts = generateCopilotContent(role).suggested;
}

function refreshActionsIfVisible() {
  if (!document.getElementById('screen-3').classList.contains('hidden')) renderScreen3Actions();
}

function onCopilotLevelChanged(profileKey) {
  state.profile = profileKey;
  saveStateToLocal();
  syncProfileControls(profileKey);

  // Keep dashboard experience-level selector in sync
  document.getElementById('select-profile-dashboard').value = profileKey;

  if (state.targetRole) {
    regenerateCopilotPosts(state.targetRole);
    renderCopilotResults();
  }
}

function onRoleSelected(role) {
  state.targetRole = role;
  state.copilotGenerated = true;

  state.profile = document.getElementById('select-copilot-level').value;

  regenerateCopilotPosts(role);
  saveStateToLocal();
  renderCopilotResults();
}

function onDashboardRoleChanged(role) {
  state.targetRole = role;
  state.copilotGenerated = true;
  regenerateCopilotPosts(role);
  saveStateToLocal();

  document.getElementById('select-role').value = role;
  document.getElementById('select-copilot-level').value = state.profile;

  renderCopilotResults();
  refreshActionsIfVisible();
  showToast(`Content roadmap updated for ${role} · ${state.profile}`);
}

function onDashboardProfileChanged(profileKey) {
  state.profile = profileKey;
  saveStateToLocal();
  syncProfileControls(profileKey);

  document.getElementById('select-copilot-level').value = profileKey;

  if (state.targetRole) regenerateCopilotPosts(state.targetRole);

  renderScreen2Dashboard();
  renderCopilotResults();
  refreshActionsIfVisible();

  if (state.targetRole) showToast(`Content roadmap updated for ${profileKey} level`);
}
