/* ════ STRATEGY HUB RENDERING ════ */
const LEVEL_NAMES = { fresher: 'Fresher', professional: 'Professional', management: 'Management' };

function setValueIf(id, value) {
  if (value) document.getElementById(id).value = value;
}

function toggleHubVisibility(show) {
  const toggles = [['copilot-results', show], ['strategy-hub-placeholder', !show], ['strategy-hub-active', show]];
  toggles.forEach(([id, visible]) => {
    document.getElementById(id).classList.toggle('hidden', !visible);
  });
}

/** Fill a container with one card per item, cycling through a palette. */
function fillCards(containerId, items, palette, makeCard) {
  document.getElementById(containerId).innerHTML = items.map((item, i) => makeCard(item, palette[i % palette.length], i)).join('');
}

function renderCopilotResults() {
  setValueIf('select-role', state.targetRole);
  setValueIf('select-role-dashboard', state.targetRole);
  setValueIf('select-profile-dashboard', state.profile);

  toggleHubVisibility(state.copilotGenerated);
  if (!state.copilotGenerated) return;

  document.getElementById('strategy-role-lbl').textContent = state.targetRole;
  document.getElementById('strategy-level-lbl').textContent = LEVEL_NAMES[state.profile] || 'Professional';

  fillCards('suggested-posts-container', state.copilotPosts, PALETTES.wp, suggestedPostCard);
  fillCards('suggested-blueprints-container', state.copilotPosts, PALETTES.bp,
    (post, bp, i) => blueprintCard(post, bp, i));

  if (!state.targetRole) return;
  const calendar = generateDynamicCalendar(state.targetRole, state.profile || 'professional');
  fillCards('calendar-tab-content', calendar, PALETTES.cal, calendarWeekCard);
}
