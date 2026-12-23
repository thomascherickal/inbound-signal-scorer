const test = require('node:test');
const assert = require('node:assert');
const { scoreAssessment } = require('./flow-helpers');
const { wait } = require('./inbound-harness');

test('the dashboard shows the score, grade and level', async () => {
  const app = await scoreAssessment('professional', 5);
  assert.strictEqual(app.$('dashboard-score-num').textContent, '50.0');
  assert.strictEqual(app.$('dashboard-grade-badge').textContent, 'D — Passive');
  assert.strictEqual(app.$('dashboard-grade-badge').className, 'grade-badge-lg grade-d');
  assert.match(app.$('dashboard-grade-desc').textContent, /exist online/);
  assert.strictEqual(app.$('dashboard-profile-lbl').textContent, 'PROFESSIONAL');
  assert.match(app.$('session-timestamp-lbl').textContent, /^Scored on .+ at /);
  assert.strictEqual(app.$('session-previous-lbl').textContent, '');
  await wait(200);
  assert.strictEqual(app.$('dashboard-score-circle').style.strokeDashoffset, '251');
});

test('breakdown bars are coloured and compared with the target', async () => {
  const app = await scoreAssessment('professional', [9, 5, 2, 7, 4, 6.5, 3.4, 8]);
  const bars = [...app.win.document.querySelectorAll('.breakdown-bar-item')];
  assert.strictEqual(bars.length, 8);
  const fills = bars.map((b) => b.querySelector('.breakdown-progress-fill').className.split(' ')[1]);
  assert.deepStrictEqual(fills, ['fill-green', 'fill-amber', 'fill-red', 'fill-green', 'fill-amber', 'fill-green', 'fill-red', 'fill-green']);
  assert.match(bars[0].textContent, /▲ 30% above target/);
  assert.match(bars[2].textContent, /▼ 60% below target/);
  await wait(200);
  assert.strictEqual(bars[0].querySelector('.breakdown-progress-fill').style.width, '90%');
});

test('a second session shows the previous score', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev("setSliderValue('linkedin', 10)");
  app.ev('handleCalculateScore()');
  assert.strictEqual(app.$('session-previous-lbl').textContent, 'Previous Score: 50.0/100');
});

test('the comparison text depends on the level and on beating the top 25%', async () => {
  const cases = [['fresher', 9, 'top', /average composite score is 38\.0 and the top 25% score is 58\.0\+/],
    ['management', 2, 'bottom', /average composite score is 52\.0 and the top 25% score is 73\.0\+/],
    ['professional', 10, 'top', /average composite score is 46\.0 and the top 25% score is 67\.0\+/],
    ['', 2, 'bottom', /average composite score is 46\.0/]];
  for (const [level, score, side, pattern] of cases) {
    const app = await scoreAssessment(level, score);
    const text = app.$('dashboard-comparison-text').textContent;
    assert.match(text, pattern);
    assert.match(text, side === 'top' ? /Excellent! .* places you in the top \d+%/ : /currently ranks in the bottom \d+%/);
  }
});

test('the percentile is never better than top 5% or worse than bottom 10%', async () => {
  const app = await scoreAssessment('professional', 10);
  assert.match(app.$('dashboard-comparison-text').textContent, /top 75%/);
  const low = await scoreAssessment('professional', 6.5);
  assert.match(low.$('dashboard-comparison-text').textContent, /bottom 10%/);
});

test('switching level on the dashboard rescores the benchmarks', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev("onDashboardProfileChanged('management')");
  assert.strictEqual(app.$('dashboard-profile-lbl').textContent, 'MANAGEMENT');
  assert.match(app.$('dashboard-comparison-text').textContent, /average composite score is 52/);
  assert.deepStrictEqual(app.toasts(), []);
});
