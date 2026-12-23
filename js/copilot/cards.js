/* ════ CARD MARKUP FOR POSTS AND CALENDAR WEEKS ════ */
const MUTED_MONO = 'color:var(--tx-mut); font-family:monospace;';

function suggestedPostCard(post, wp) {
  return `
    <div style="background:${wp.bg}; border:1px solid ${wp.border}; border-left:4px solid ${wp.left}; padding:1.2rem; border-radius:8px; display:flex; flex-direction:column; justify-content:space-between;">
      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.55rem; align-items:center; flex-wrap:wrap; gap:0.3rem;">
          <span style="font-size:0.7rem; font-weight:700; color:${wp.badgeTx}; background:${wp.badge}; border:1px solid ${wp.border}; padding:0.15rem 0.55rem; border-radius:20px; text-transform:uppercase; letter-spacing:0.06em;">${post.type}</span>
          <span style="font-size:0.7rem; ${MUTED_MONO}">${post.length}</span>
        </div>
        <h4 style="font-size:0.95rem; font-weight:700; margin:0 0 0.7rem 0; color:var(--tx-pri); line-height:1.4;">${post.title}</h4>
        <div style="font-size:0.82rem; color:var(--tx-sec); line-height:1.7; white-space:pre-line;">${post.summary}</div>
      </div>
    </div>
  `;
}

function blueprintCard(post, bp, index) {
  return `
    <div style="background:#0e0e0e; border:1px solid ${bp.border}; border-left:4px solid ${bp.left}; padding:1.5rem; border-radius:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem; flex-wrap:wrap; gap:0.5rem;">
        <span style="font-size:0.7rem; font-weight:700; color:${bp.badgeTx}; background:${bp.badge}; border:1px solid ${bp.border}; padding:0.25rem 0.7rem; border-radius:20px; text-transform:uppercase; letter-spacing:0.06em;">Blueprint ${index + 1} · ${post.type}</span>
        <span style="font-size:0.72rem; ${MUTED_MONO} background:rgba(255,255,255,0.05); padding:0.15rem 0.5rem; border-radius:4px;">${post.length}</span>
      </div>
      <h4 style="font-size:1.05rem; font-weight:700; color:var(--tx-pri); margin:0 0 0.85rem 0; line-height:1.4;">${post.title}</h4>
      <div style="font-size:0.84rem; color:var(--tx-sec); line-height:1.75; white-space:pre-line;">${post.summary}</div>
    </div>
  `;
}

function calendarWeekCard(week, c, index) {
  return `
    <div style="background:${c.bg}; border:1px solid ${c.border}; padding:1.5rem; border-radius:10px; display:flex; flex-direction:column; gap:0.7rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; border-bottom:1px solid rgba(255,255,255,0.07); padding-bottom:0.7rem;">
        <h4 style="font-size:1.1rem; font-weight:700; color:${c.accent}; margin:0; display:flex; align-items:center; gap:0.5rem;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; border-radius:50%; background:${c.label}; font-size:0.78rem; font-weight:800; color:${c.labelTx}; flex-shrink:0;">${index + 1}</span>
          ${week.topic}
        </h4>
        <span style="font-size:0.72rem; background:${c.label}; color:${c.labelTx}; padding:0.2rem 0.65rem; border-radius:20px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; white-space:nowrap;">${week.format}</span>
      </div>
      <p style="font-size:0.88rem; color:var(--tx-sec); line-height:1.6; margin:0;">
        <span style="font-weight:700; color:${c.accent};">Focus: </span>${week.focus}
      </p>
      <div style="font-size:0.88rem; color:var(--tx-sec); line-height:1.7; white-space:pre-line;">
        <span style="font-weight:700; color:${c.accent};">Action Plan:</span><br><span style="color:var(--tx-pri); display:block; margin-top:0.3rem;">${week.action}</span>
      </div>
    </div>
  `;
}
