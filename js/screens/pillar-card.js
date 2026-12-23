/* ════ PILLAR CARD MARKUP (SCREEN 1) ════ */
function benchmarkBoxHtml(benchmarkVal) {
  return `
    <div class="benchmark-box">
      🎯 Target Benchmark for <strong>${state.profile.toUpperCase()}</strong>: <strong>${benchmarkVal}/10</strong>.
      Top-quartile ${state.profile}s score <strong>${Math.min(benchmarkVal + 2, 10)}/10</strong> on this pillar.
    </div>
  `;
}

function pillarHeaderHtml(pillar, userScore) {
  return `
    <div class="pillar-header">
      <div class="pillar-title-wrap">
        <div class="pillar-num">${pillar.id}</div>
        <h3 class="pillar-name">${pillar.name}</h3>
        <span class="pillar-weight-badge">Weight: ${pillar.weight * 100}%</span>
      </div>
      <button class="tooltip-trigger" aria-label="Learn more about weightings">
        <span id="status-icon-${pillar.key}" style="font-size: 1.1rem; vertical-align: middle; line-height: 1;">${getStatusIcon(userScore)}</span>
        <div class="tooltip-content">
          <div class="tooltip-header">Recruiter Insight</div>
          ${pillar.tooltip}
        </div>
      </button>
    </div>
  `;
}

function pillarCardHtml(pillar) {
  const userScore = state.scores[pillar.key];
  const description = pillar.desc[state.profile] || pillar.desc['professional'];
  return `
    ${pillarHeaderHtml(pillar, userScore)}
    <p class="pillar-desc">${description}</p>
    ${benchmarkBoxHtml(pillarBenchmark(pillar))}
    ${diagnosticsHtml(pillar)}
    ${sliderHtml(pillar, userScore)}
    <div class="live-preview-row">
      <span>Your rating contribution: <strong id="weighted-${pillar.key}">${(userScore * pillar.weight * 10).toFixed(1)}</strong> points out of 100</span>
    </div>
    <div class="slider-interpretation-row" id="interpret-${pillar.key}">
      Interpretation: ${getPillarInterpretationText(pillar, userScore)}
    </div>
  `;
}

function renderScreen1Pillars() {
  const container = document.getElementById('pillars-list');
  container.innerHTML = '';
  PILLARS.forEach((pillar) => {
    const card = document.createElement('div');
    card.className = 'card pillar-card';
    card.id = `pillar-card-${pillar.key}`;
    card.innerHTML = pillarCardHtml(pillar);
    container.appendChild(card);
  });
  updatePillarsScoredProgress();
}
