/* ════ REPORT DOCUMENT TEMPLATE ════ */
function reportDocument({ composite, grade, activeProfile, dateStr, breakdownHTML, completedHTML }) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Inbound Readiness Report - ${activeProfile}</title>
      <style>${PRINT_STYLES.report}</style>
    </head>
    <body>
      <div style="display:flex; justify-content:space-between; align-items:center;" class="btn-print">
        <span style="font-size:0.85rem; color:#777;">Inbound Readiness Scorer Report</span>
        <button onclick="window.print()" style="padding:8px 16px; background-color:#c9a84c; border:none; color:#000; font-weight:bold; cursor:pointer; border-radius:4px;">Print / Save as PDF</button>
      </div>
      <div style="border-bottom:3px solid #c9a84c; padding-bottom:10px; margin-bottom:20px; margin-top:20px;">
        <h1 style="margin:0; font-size:2.2rem;">Inbound Readiness Report</h1>
        <p style="margin:5px 0 0; color:#666; font-style:italic;">Inbound Recruitment Readiness Assessment by Thomas Cherickal</p>
      </div>
      <table class="header-table">
        <tr>
          <td><strong>Profile Target Tier:</strong> ${activeProfile}</td>
          <td style="text-align:right;"><strong>Report Date:</strong> ${dateStr}</td>
        </tr>
      </table>
      <div class="score-card">
        <div style="font-size:0.9rem; text-transform:uppercase; letter-spacing:0.1em; color:#777;">Composite Readiness Score</div>
        <div class="score-num">${composite.toFixed(1)}<span style="font-size:1.5rem; color:#888;">/100</span></div>
        <div class="grade-badge">Grade: ${grade}</div>
      </div>
      <h2>Pillar Breakdown Analysis</h2>
      <table class="table-wrap">
        <thead>
          <tr style="background-color:#f2f2f2;">
            <th style="${TH} text-align:left;">Pillar Details</th>
            <th style="${TH} text-align:center;">Rating</th>
            <th style="${TH} text-align:center;">Weight</th>
            <th style="${TH} text-align:right;">Contribution</th>
          </tr>
        </thead>
        <tbody>${breakdownHTML}</tbody>
      </table>
      <h2>Completed Acceleration Tasks</h2>
      <ul>${completedHTML}</ul>
      <div class="footer">
        Inbound Readiness Scorer<br>
        © 2026 Thomas Cherickal · thomascherickal.com
      </div>
    </body>
    </html>
  `;
}
