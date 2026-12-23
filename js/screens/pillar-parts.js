/* ════ PILLAR CARD PARTS: checklist and slider markup ════ */
const SLIDER_TICKS = [
  [0, 'Not started'], [2.5, ''], [5, 'Average'], [7.5, ''], [10, 'Exceptional'],
];

function checkboxHtml(pillar, diagText, index) {
  const isChecked = state.checkboxes[pillar.key].includes(index) ? 'checked' : '';
  return `
    <label class="checkbox-item">
      <input type="checkbox" data-pillar="${pillar.key}" data-index="${index}" ${isChecked} onchange="handleDiagnosticChange(this)">
      <span>${diagText}</span>
    </label>
  `;
}

function sliderTickHtml(key, [value, caption]) {
  const sub = caption ? `<br><span style="font-size:0.55rem; color:var(--tx-mut);">${caption}</span>` : '';
  return `<span class="tick-label" onclick="setSliderValue('${key}', ${value})">${value}${sub}</span>`;
}

function diagnosticsHtml(pillar) {
  const range = getRecommendedScoreRange(state.checkboxes[pillar.key].length);
  return `
    <div class="diagnostic-wrap">
      <div class="diagnostic-title">Diagnostic Checklists (Check all that apply)</div>
      <div style="display:flex; flex-direction:column; gap:0.2rem;">
        ${pillar.diagnostics.map((text, i) => checkboxHtml(pillar, text, i)).join('')}
      </div>
      <div class="diagnostic-hint" id="hint-${pillar.key}">
        Based on your checklists, your score is likely in the <strong>${range}</strong> range.
      </div>
    </div>
  `;
}

function sliderHtml(pillar, userScore) {
  const key = pillar.key;
  return `
    <div class="slider-wrap">
      <div class="slider-header-row">
        <span class="slider-label-left">Your Self-Assessed Pillar Rating</span>
        <span class="slider-label-val" id="val-label-${key}">${userScore}/10</span>
      </div>
      <div class="slider-container">
        <input type="range" class="slider-input" min="0" max="10" step="0.5" value="${userScore}" id="slider-${key}"
          oninput="handleSliderMove('${key}', this.value)" onchange="handleSliderCommit('${key}')">
      </div>
      <div class="slider-ticks">${SLIDER_TICKS.map((t) => sliderTickHtml(key, t)).join('')}</div>
    </div>
  `;
}
