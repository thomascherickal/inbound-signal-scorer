/* ════ CONTENT PLAN PRINT VIEW ════ */
function planWeekHtml(wk, i) {
  return `
    <div class="pdf-week-card" style="margin-bottom: 15px; background: #222; padding: 15px; border-radius: 6px; border: 1px solid #333;">
      <h3 style="color: #d4a030; margin-top: 0; margin-bottom: 8px;">Week ${i + 1}: ${wk.topic}</h3>
      <p style="margin: 4px 0;"><strong>Format:</strong> ${wk.format}</p>
      <p style="margin: 4px 0;"><strong>Focal Focus:</strong> ${wk.focus}</p>
      <p style="margin: 4px 0; color: #eee; white-space: pre-line;"><strong>Weekly Action Plan:</strong><br>${wk.action}</p>
    </div>
  `;
}

function planArticleHtml(post, i) {
  return `
    <div class="pdf-article-card" style="page-break-inside: avoid;">
      <h3>Article ${i + 1}: ${post.title} (${post.type})</h3>
      <p><strong>Length:</strong> ${post.length}</p>
      <pre style="white-space: pre-wrap; font-family: monospace; font-size: 0.8rem; background: #1a1a1a; padding: 15px; border-radius: 6px; border: 1px solid #333; color: #eee; margin-top: 5px;">${post.summary}</pre>
    </div>
  `;
}

function planDocument(calendarHtml, articlesHtml) {
  return `
    <html>
    <head>
      <title>Inbound Readiness Content Plan - ${state.targetRole}</title>
      <style>${PRINT_STYLES.plan}</style>
    </head>
    <body>
      <div class="pdf-header">
        <h1 style="margin:0;">Inbound Readiness Content Plan</h1>
        <p style="margin:5px 0 0 0; color:#888;">Target Career Role: ${state.targetRole} | Expertise: ${state.expertise}</p>
      </div>
      <h2>30-Day Weekly Content Calendar</h2>
      <div class="grid">${calendarHtml}</div>
      <h2>10 Suggested Articles with 50-Line Summaries</h2>
      <div>${articlesHtml}</div>
    </body>
    </html>
  `;
}

function downloadPdfContentPlan() {
  if (!state.copilotGenerated) {
    showToast('Please activate the AI Content Copilot first!');
    return;
  }

  const printWindow = window.open('', '_blank');
  const calendar = generateDynamicCalendar(state.targetRole, state.profile);
  printWindow.document.write(
    planDocument(calendar.map(planWeekHtml).join(''), state.copilotPosts.map(planArticleHtml).join('')),
  );
  printWindow.document.close();

  // Wait for font rendering then prompt print
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 500);
}
