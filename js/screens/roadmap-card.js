/* ════ AI CONTENT ROADMAP CARD (SCREEN 3) ════ */
function roadmapItemHtml(post, ap) {
  return `
    <div style="background:#0e0e0e; border:1px solid ${ap.border}; border-left:4px solid ${ap.left}; padding:1.2rem; border-radius:8px; margin-bottom:0.8rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem; flex-wrap:wrap; gap:0.4rem;">
        <span style="font-size:0.7rem; font-weight:700; color:${ap.badgeTx}; background:${ap.badge}; border:1px solid ${ap.border}; padding:0.2rem 0.6rem; border-radius:20px; text-transform:uppercase; letter-spacing:0.06em;">${post.type}</span>
        <span style="font-size:0.7rem; ${MUTED_MONO} background:rgba(255,255,255,0.05); padding:0.15rem 0.45rem; border-radius:4px;">${post.length}</span>
      </div>
      <h4 style="font-size:0.95rem; font-weight:700; margin:0 0 0.65rem 0; color:var(--tx-pri); line-height:1.4;">${post.title}</h4>
      <div style="font-size:0.82rem; color:var(--tx-sec); line-height:1.7; white-space:pre-line;">${post.summary}</div>
    </div>
  `;
}

function roadmapCardHtml() {
  const items = state.copilotPosts
    .map((post, i) => roadmapItemHtml(post, PALETTES.bp[i % PALETTES.bp.length]))
    .join('');
  return `
    <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:1.5rem; border-bottom:1px solid var(--border-str); padding-bottom:1rem;">
      <div style="font-size:1.8rem;">🚀</div>
      <div>
        <h3 style="font-size:1.25rem; color:var(--gold-lt); margin:0;">AI Content Roadmap — ${state.targetRole || 'Your Role'}</h3>
        <p style="font-size:0.8rem; color:var(--tx-sec); margin:0.3rem 0 0 0;">10 tailored content blueprints for the <strong style="color:var(--gold)">${LEVEL_NAMES[state.profile] || 'Professional'}</strong> experience level. Est. article lengths shown per card.</p>
      </div>
    </div>
    <div>${items}</div>
  `;
}

function renderScreen3Actions() {
  const container = document.getElementById('action-list-container');
  container.innerHTML = '';

  const actions = generatePriorityActionsList();
  if (actions.length === 0) container.innerHTML = EXCEPTIONAL_HTML;

  actions.forEach((action) => {
    const isResolved = state.completed_actions.includes(action.id);
    const card = document.createElement('div');
    card.className = `action-card ${isResolved ? 'resolved' : ''}`;
    card.id = `action-card-${action.id}`;
    card.innerHTML = actionCardHtml(action, isResolved);
    container.appendChild(card);
  });

  if (!state.copilotGenerated) return;
  const copilotCard = document.createElement('div');
  copilotCard.className = 'card';
  copilotCard.style.marginTop = '2rem';
  copilotCard.style.padding = '1.8rem';
  copilotCard.innerHTML = roadmapCardHtml();
  container.appendChild(copilotCard);
}
