/* ════ SCREEN 4: RE-EVALUATION MODAL ════ */
function toggleActionComplete(actionId, pKey) {
  const idx = state.completed_actions.indexOf(actionId);
  if (idx === -1) {
    // Completing triggers the custom re-evaluation modal
    activeReevalActionId = actionId;
    activeReevalPillarKey = pKey;
    openReevalModal(actionId, pKey);
    return;
  }
  state.completed_actions.splice(idx, 1);
  saveStateToLocal();
  renderScreen3Actions();
  showToast('Action marked as incomplete.');
}

function openReevalModal(actionId, pKey) {
  const pillar = pillarByKey(pKey);
  const title = findActionTitle(actionId);
  const actionLabel = title ? `"${title}"` : 'this step';

  document.getElementById('reeval-modal-body').innerHTML = `
    Nice work completing: <strong>${actionLabel}</strong>!<br><br>
    This action targets <strong>${pillar.name}</strong>, which you previously rated as <strong>${state.scores[pKey]}/10</strong>.<br><br>
    How would you rate this pillar now, given the improvements you just executed?
  `;
  document.getElementById('modal-slider-title').textContent = `Update ${pKey.toUpperCase()} score`;
  document.getElementById('modal-slider-range').value = state.scores[pKey];
  updateModalSliderLabel(state.scores[pKey]);
  document.getElementById('reeval-modal').classList.add('active');
}

function updateModalSliderLabel(val) {
  document.getElementById('modal-slider-val-lbl').textContent = `${val}/10`;
}

function dismissReevalModal() {
  document.getElementById('reeval-modal').classList.remove('active');
  activeReevalActionId = null;
  activeReevalPillarKey = null;
}

function closeReevalModal() {
  dismissReevalModal();
  renderScreen3Actions();
}

function logReevalSession(newComposite) {
  state.sessions.push({
    timestamp: new Date().toISOString(),
    scores: { ...state.scores },
    composite: newComposite,
    grade: getGradeLetter(newComposite),
    completed_actions: [activeReevalActionId],
  });
}

function confirmReevalScore() {
  const newVal = parseFloat(document.getElementById('modal-slider-range').value);
  if (!state.completed_actions.includes(activeReevalActionId)) {
    state.completed_actions.push(activeReevalActionId);
  }

  const oldComposite = getCompositeScore();
  state.scores[activeReevalPillarKey] = newVal;
  const newComposite = getCompositeScore();

  logReevalSession(newComposite);
  calculateStreak();
  saveStateToLocal();

  const diff = (newComposite - oldComposite).toFixed(1);
  showToast(
    `Score updated! Composite increased from ${oldComposite.toFixed(1)} to ${newComposite.toFixed(1)} (+${diff} pts)!`,
    5000,
  );

  dismissReevalModal();
  animateScoreUpdate(oldComposite, newComposite);
  renderScreen3Actions();
}

function animateScoreUpdate(start, end) {
  const el = document.getElementById('top-composite-score');
  const duration = 800; // 0.8s
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    el.textContent = (start + progress * (end - start)).toFixed(1);
    if (progress < 1) return requestAnimationFrame(step);
    el.textContent = end.toFixed(1);
    updateFloatingBubble();
  }
  requestAnimationFrame(step);
}
