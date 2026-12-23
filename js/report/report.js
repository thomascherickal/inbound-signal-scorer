/* ════ PRINTABLE SCORE REPORT AND SHARE TEXT ════ */
const TD = 'padding:8px; border:1px solid #ddd;';
const TH = 'padding:10px; border:1px solid #ddd;';

function pillarRowHtml(p) {
  const score = state.scores[p.key];
  return `
    <tr>
      <td style="${TD} font-weight:bold;">Pillar ${p.id}: ${p.name}</td>
      <td style="${TD} text-align:center; font-family:monospace;">${score.toFixed(1)}/10</td>
      <td style="${TD} text-align:center;">${p.weight * 100}%</td>
      <td style="${TD} text-align:right; font-family:monospace;">${(score * p.weight * 10).toFixed(1)} pts</td>
    </tr>
  `;
}

function completedListHtml() {
  if (state.completed_actions.length === 0)
    return '<p style="color:#666; font-style:italic;">No tasks checked complete yet.</p>';
  return state.completed_actions.map((id) => `<li>✅ ${findActionTitle(id) || id}</li>`).join('');
}

function downloadReport() {
  const composite = getCompositeScore();
  const html = reportDocument({
    composite,
    grade: getGradeLetter(composite),
    activeProfile: state.profile.toUpperCase(),
    dateStr: new Date().toLocaleDateString(),
    breakdownHTML: PILLARS.map(pillarRowHtml).join(''),
    completedHTML: completedListHtml(),
  });

  const win = window.open();
  win.document.write(html);
  win.document.close();
}

function shareProgressText() {
  const compVal = getCompositeScore();
  const activeProfile = levelLabel(state.profile);
  const shareText = `My Inbound Readiness Score: ${compVal.toFixed(1)}/100 (Grade: ${getGradeLetter(compVal)}) as a ${activeProfile}.\nGet your score at: thomascherickal.com`;

  navigator.clipboard
    .writeText(shareText)
    .then(() => showToast('Text block copied to clipboard! Share it on LinkedIn for accountability.'))
    .catch((err) => {
      console.error('Could not copy sharing text', err);
      showToast('Error copying. Please select and copy manually.');
    });
}
