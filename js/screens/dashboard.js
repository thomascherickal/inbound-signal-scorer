/* ════ SCREEN 2: SCORE DASHBOARD ════ */
function barColorClass(val) {
  if (val >= 7) return 'fill-green';
  return val >= 4 ? 'fill-amber' : 'fill-red';
}

function breakdownDeltaHtml(val, target) {
  const diffPercent = Math.abs(val - target) * 10;
  return val >= target
    ? `<span class="above">▲ ${diffPercent}% above target</span>`
    : `<span class="below">▼ ${diffPercent}% below target</span>`;
}

function breakdownBarHtml(pillar, val, target) {
  return `
    <div class="breakdown-text-row">
      <span class="breakdown-bar-name">${pillar.id}. ${pillar.name}</span>
      <span class="breakdown-bar-val">${val}/10</span>
    </div>
    <div class="breakdown-progress-track">
      <div class="breakdown-progress-fill ${barColorClass(val)}" style="width: 0%"></div>
      <div class="benchmark-tick-indicator" style="left: ${target * 10}%">
        <div class="benchmark-tick-label">Tgt: ${target}</div>
      </div>
    </div>
    <div class="breakdown-delta-row">${breakdownDeltaHtml(val, target)}</div>
  `;
}

function renderBreakdownBars() {
  const wrap = document.getElementById('breakdown-bars-wrap');
  wrap.innerHTML = '';
  PILLARS.forEach((pillar) => {
    const val = Math.round(state.scores[pillar.key]);
    const item = document.createElement('div');
    item.className = 'breakdown-bar-item';
    item.innerHTML = breakdownBarHtml(pillar, val, Math.round(pillarBenchmark(pillar)));
    wrap.appendChild(item);
    setTimeout(() => {
      item.querySelector('.breakdown-progress-fill').style.width = `${val * 10}%`;
    }, 150);
  });
}

function comparisonHtml(composite) {
  const { avg, top } = COMPOSITE_BENCHMARKS[state.profile] || COMPOSITE_BENCHMARKS.professional;
  const lead = `For a <strong>${state.profile.toUpperCase()}</strong>, the average composite score is ${avg.toFixed(1)} and the top 25% score is ${top.toFixed(1)}+.`;
  const yours = `Your score of <strong>${composite.toFixed(1)}</strong>`;
  if (composite >= top) {
    const pct = Math.round(100 - ((composite - top) / (100 - top)) * 25);
    return `${lead} Excellent! ${yours} places you in the <strong>top ${Math.max(pct, 5)}%</strong> of candidates. You are highly positioned to pull inbound recruiters!`;
  }
  const pct = Math.round(((top - composite) / top) * 75);
  return `${lead} ${yours} currently ranks in the <strong>bottom ${Math.max(pct, 10)}%</strong>. Address the highlighted action steps below to rapidly boost your standing.`;
}

function renderSessionLabels() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  document.getElementById('session-timestamp-lbl').textContent = `Scored on ${now.toLocaleDateString()} at ${time}`;

  const prev = state.sessions[state.sessions.length - 2];
  document.getElementById('session-previous-lbl').textContent = prev
    ? `Previous Score: ${prev.composite.toFixed(1)}/100`
    : '';
}

function renderScreen2Dashboard() {
  const composite = getCompositeScore();
  const grade = getGradeLetter(composite);
  const gradeInfo = getGradeDetails(grade);

  // r = 80 -> circumference ~ 502
  const circle = document.getElementById('dashboard-score-circle');
  const offset = 502 - (composite / 100) * 502;
  setTimeout(() => {
    circle.style.strokeDashoffset = offset;
  }, 100);

  document.getElementById('dashboard-score-num').textContent = composite.toFixed(1);
  const badge = document.getElementById('dashboard-grade-badge');
  badge.textContent = gradeInfo.title;
  badge.className = `grade-badge-lg grade-${grade.toLowerCase()}`;
  document.getElementById('dashboard-grade-desc').textContent = gradeInfo.desc;
  document.getElementById('dashboard-profile-lbl').textContent = state.profile.toUpperCase();

  renderBreakdownBars();
  renderSessionLabels();
  document.getElementById('dashboard-comparison-text').innerHTML = comparisonHtml(composite);
}
