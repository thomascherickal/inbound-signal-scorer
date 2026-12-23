/* ════ HISTORY DRAWER ════ */
const NO_SESSIONS_HTML = `<div style="text-align:center; color:var(--tx-mut); margin-top:2rem; font-size:0.9rem;">No sessions logged yet.</div>`;
const STEP_BADGE = `<span class="history-log-updated-badge">✓ Step Completed</span>`;
const ASSESSMENT_BADGE = `<span class="history-log-updated-badge" style="background-color:var(--gold-fill); color:var(--gold);">Assessment</span>`;

function historyItemHtml(sess) {
  const when = new Date(sess.timestamp);
  const dateStr = when.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const timeStr = when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const hasSteps = sess.completed_actions && sess.completed_actions.length > 0;
  return `
    <div class="history-log-item-header">
      <span>${dateStr} at ${timeStr}</span>
      ${hasSteps ? STEP_BADGE : ASSESSMENT_BADGE}
    </div>
    <div class="history-log-item-score-row">
      <span class="history-log-score">Score: ${sess.composite.toFixed(1)}/100</span>
      <span style="font-weight:700; color:var(--gold-lt);">Grade: ${sess.grade}</span>
    </div>
  `;
}

function renderHistoryLog(list) {
  list.innerHTML = '';
  if (state.sessions.length === 0) list.innerHTML = NO_SESSIONS_HTML;

  // Newest first
  [...state.sessions].reverse().forEach((sess) => {
    const item = document.createElement('div');
    item.className = 'history-log-item';
    item.innerHTML = historyItemHtml(sess);
    list.appendChild(item);
  });
}

function openHistoryDrawer() {
  document.getElementById('history-drawer-overlay').classList.add('active');
  document.getElementById('history-drawer').classList.add('active');
  document.getElementById('drawer-streak-num').textContent =
    `${state.streak_days} Day${state.streak_days === 1 ? '' : 's'}`;

  renderHistoryLog(document.getElementById('drawer-log-list'));
  drawHistoryChart();
}

function closeHistoryDrawer() {
  document.getElementById('history-drawer-overlay').classList.remove('active');
  document.getElementById('history-drawer').classList.remove('active');
}
