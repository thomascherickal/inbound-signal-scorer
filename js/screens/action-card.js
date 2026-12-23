/* ════ ACTION CARD MARKUP (SCREEN 3) ════ */
function actionStepHtml(step, idx) {
  return `
    <li class="action-step-item">
      <span class="action-step-num">${idx + 1}.</span>
      <span>${step}</span>
    </li>
  `;
}

function integrationHtml(integration) {
  return `
    <div class="integration-box">
      <div class="integration-title">🔧 Step-by-Step Profile Integration (${integration.platform})</div>
      <ul class="integration-steps">${integration.steps.map((s) => `<li>${s}</li>`).join('')}</ul>
    </div>
  `;
}

function actionHeaderHtml(action, isResolved) {
  return `
    <div class="action-card-header">
      <div>
        <div class="action-badges">
          <span class="action-priority-badge priority-${action.priority.toLowerCase()}">${action.priority}</span>
          <span class="action-pillar-badge">Pillar ${action.pillarId}: ${action.pillarName}</span>
        </div>
        <h3 class="action-title">${action.title}</h3>
      </div>
      <button class="toggle-complete-btn" onclick="toggleActionComplete('${action.id}', '${action.pillarKey}')">
        ${isResolved ? '✓ Completed' : 'Mark as Complete'}
      </button>
    </div>
  `;
}

function actionCardHtml(action, isResolved) {
  const compositeImpact = (action.impact * action.pillarWeight * 10).toFixed(1);
  return `
    ${actionHeaderHtml(action, isResolved)}
    <div class="action-why"><strong>Why it matters:</strong> ${action.why}</div>
    <div>
      <div class="action-steps-title">What to do:</div>
      <ul class="action-steps-list">${action.steps.map(actionStepHtml).join('')}</ul>
    </div>
    ${integrationHtml(action.integration)}
    <div class="action-meta-box">
      <div class="action-meta-item">⏱️ Effort: <strong>${action.effort}</strong></div>
      <div class="action-meta-item">📈 Expected Impact: Pillar <strong>+${action.impact} pts</strong> (<strong class="impact-value">+${compositeImpact} composite pts</strong>)</div>
    </div>
  `;
}

const EXCEPTIONAL_HTML = `
  <div class="card text-center" style="padding:3rem 2rem; margin-bottom: 2rem;">
    <div style="font-size:3rem; margin-bottom:1rem;">🎉</div>
    <h3>Exceptional Positioning Achieved!</h3>
    <p style="color:var(--tx-sec); margin:1rem auto 2rem; max-width:480px;">
      You have exceeded all benchmarks across all 8 pillars of inbound recruitment. You are currently running the inbound architecture at maximum conversion yield. Keep publishing consistently to protect your momentum!
    </p>
  </div>
`;
