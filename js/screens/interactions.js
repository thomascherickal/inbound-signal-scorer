/* ════ PILLAR INTERACTIONS: checklists, sliders, calculate ════ */
const pillarByKey = (key) => PILLARS.find((p) => p.key === key);

function rangeHintHtml(count) {
  return `Based on your checklists, your score is likely in the <strong>${getRecommendedScoreRange(count)}</strong> range.`;
}

function handleDiagnosticChange(checkboxEl) {
  const pKey = checkboxEl.getAttribute('data-pillar');
  const idx = parseInt(checkboxEl.getAttribute('data-index'), 10);
  const checked = state.checkboxes[pKey];

  if (!checkboxEl.checked) state.checkboxes[pKey] = checked.filter((x) => x !== idx);
  else if (!checked.includes(idx)) checked.push(idx);

  document.getElementById(`hint-${pKey}`).innerHTML = rangeHintHtml(state.checkboxes[pKey].length);

  const ratio = state.checkboxes[pKey].length / pillarByKey(pKey).diagnostics.length;
  setSliderValue(pKey, Math.round(ratio * 100) / 10);
}

function handleSliderMove(pKey, value) {
  const scoreVal = parseFloat(value);
  state.scores[pKey] = scoreVal;
  state.touched[pKey] = true;
  const pillar = pillarByKey(pKey);

  const setText = (id, text) => (document.getElementById(id).textContent = text);
  setText(`val-label-${pKey}`, `${scoreVal.toFixed(1)}/10`);
  setText(`status-icon-${pKey}`, getStatusIcon(scoreVal));
  setText(`weighted-${pKey}`, (scoreVal * pillar.weight * 10).toFixed(1));
  document.getElementById(`interpret-${pKey}`).innerHTML =
    `Interpretation: ${getPillarInterpretationText(pillar, scoreVal)}`;
  document.getElementById(`pillar-card-${pKey}`).classList.remove('slider-untouched-alert');

  updateFloatingBubble();
  updateTopBar();
}

function handleSliderCommit() {
  saveStateToLocal();
  updatePillarsScoredProgress();
}

function setSliderValue(pKey, val) {
  document.getElementById(`slider-${pKey}`).value = val;
  handleSliderMove(pKey, val);
  handleSliderCommit();
}

const untouchedPillars = () => PILLARS.filter((p) => !state.touched[p.key]);

function updatePillarsScoredProgress() {
  document.getElementById('top-progress-indicator').textContent =
    `${PILLARS.length - untouchedPillars().length} of 8 rated`;
}
