const test = require('node:test');
const assert = require('node:assert');
const { scoreAssessment } = require('./flow-helpers');

test('an empty history says so and shows the chart placeholder', async () => {
  const app = await scoreAssessment('professional', 5, { x: '1' });
  app.ev('state.sessions = []; state.streak_days = 0');
  app.ev('openHistoryDrawer()');
  assert.ok(app.$('history-drawer').classList.contains('active'));
  assert.ok(app.$('history-drawer-overlay').classList.contains('active'));
  assert.match(app.$('drawer-log-list').textContent, /No sessions logged yet\./);
  assert.strictEqual(app.$('drawer-streak-num').textContent, '0 Days');
  assert.strictEqual(app.$('chart-placeholder').style.display, 'block');
  assert.deepStrictEqual(app.calls.ops.map((o) => o[0]), ['clearRect']);
});

test('one session is listed with a singular streak and no chart', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev('openHistoryDrawer()');
  assert.strictEqual(app.$('drawer-streak-num').textContent, '1 Day');
  const items = app.win.document.querySelectorAll('.history-log-item');
  assert.strictEqual(items.length, 1);
  assert.match(items[0].textContent, /Score: 50\.0\/100/);
  assert.match(items[0].textContent, /Grade: D/);
  assert.match(items[0].textContent, /Assessment/);
  assert.strictEqual(app.$('chart-placeholder').style.display, 'block');
});

test('several sessions list newest first and draw the progress chart', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev("setSliderValue('linkedin', 10)");
  app.ev('handleCalculateScore()');
  app.ev("toggleActionComplete('x', 'brand'); confirmReevalScore()");
  app.ev('openHistoryDrawer()');
  const items = [...app.win.document.querySelectorAll('.history-log-item')].map((i) => i.textContent);
  assert.strictEqual(items.length, 3);
  assert.match(items[0], /Step Completed/);
  assert.match(items[2], /Score: 50\.0/);
  assert.strictEqual(app.$('chart-placeholder').style.display, 'none');
  const names = app.calls.ops.map((o) => o[0]);
  assert.strictEqual(names.filter((n) => n === 'arc').length, 6);
  for (const name of ['scale', 'moveTo', 'lineTo', 'stroke', 'fill', 'closePath', 'stop']) assert.ok(names.includes(name), name);
});

test('the chart is sized from the canvas and plots one point per session', async () => {
  const app = await scoreAssessment('professional', 0);
  app.ev("setSliderValue('linkedin', 10)");
  app.ev('handleCalculateScore()');
  app.ev('drawHistoryChart()');
  const arcs = app.calls.ops.filter((o) => o[0] === 'arc' && o[3] === 4);
  assert.deepStrictEqual(arcs.map((a) => [a[1], a[2]]), [[35, 180], [380, 180 - ((20 / 100) * 160)]]);
});

test('the drawer closes', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev('openHistoryDrawer()');
  app.ev('closeHistoryDrawer()');
  assert.ok(!app.$('history-drawer').classList.contains('active'));
  assert.ok(!app.$('history-drawer-overlay').classList.contains('active'));
});
