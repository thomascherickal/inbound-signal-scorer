/* ════ COMPOSITE SCORE, GRADES AND STATUS ICONS ════ */
function getCompositeScore() {
  let total = 0;
  // Multiply 0-10 score by weight * 10 to scale to 100
  PILLARS.forEach((p) => (total += state.scores[p.key] * p.weight * 10));
  return Math.round(total * 10) / 10; // 1 decimal place
}

function getGradeLetter(score) {
  if (score < 40) return 'F';
  if (score < 55) return 'D';
  if (score < 70) return 'C';
  if (score < 85) return 'B';
  return 'A';
}

const getGradeDetails = (grade) => GRADES[grade];

function getStatusIcon(score) {
  const val = parseFloat(score);
  if (val <= 2.5) return '🔴';
  if (val <= 5.0) return '🟡';
  if (val <= 7.5) return '🟢';
  return '🔵';
}

function getRecommendedScoreRange(checkedCount) {
  if (checkedCount === 0) return '0 - 2';
  if (checkedCount <= 2) return '3 - 4';
  if (checkedCount === 3) return '5 - 6';
  if (checkedCount === 4) return '7 - 8';
  return '9 - 10';
}

function getPillarInterpretationText(pillar, score) {
  const match = pillar.interpretations.find((interp) => score >= interp.min && score <= interp.max);
  return match ? `<strong>${match.label}</strong> — ${match.desc}` : 'No rating recorded.';
}

/** The benchmark a pillar is judged against for the chosen experience level. */
const pillarBenchmark = (pillar) => pillar.benchmarks[state.profile] || 5;

function calculateStreak() {
  const todayStr = new Date().toISOString().split('T')[0];
  if (state.last_active === todayStr) return; // already active today

  if (state.last_active) {
    const diffTime = Math.abs(new Date(todayStr) - new Date(state.last_active));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 1) state.streak_days += 1;
    else if (diffDays > 1) state.streak_days = 1; // broken, restart
  } else {
    state.streak_days = 1; // start first streak
  }
  state.last_active = todayStr;
}
