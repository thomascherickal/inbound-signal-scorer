/* ════ CALCULATE SCORE ════ */
function handleBubbleClick() {
  const untouched = untouchedPillars();
  if (untouched.length === 0) handleCalculateScore();
  else showToast(`Complete all ratings! ${untouched.length} remaining.`);
}

function flagUntouchedPillars(untouched) {
  untouched.forEach((p) => document.getElementById(`pillar-card-${p.key}`).classList.add('slider-untouched-alert'));
  document.getElementById(`pillar-card-${untouched[0].key}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
  showToast('Rate all pillars before calculating your composite score!', 4000);
}

function handleCalculateScore() {
  const untouched = untouchedPillars();
  if (untouched.length > 0) return flagUntouchedPillars(untouched);

  const composite = getCompositeScore();
  state.sessions.push({
    timestamp: new Date().toISOString(),
    scores: { ...state.scores },
    composite,
    grade: getGradeLetter(composite),
    completed_actions: [],
  });

  calculateStreak();
  saveStateToLocal();
  transitionScreen(2);
}
