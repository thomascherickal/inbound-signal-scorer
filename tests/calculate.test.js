const test = require('node:test');
const assert = require('node:assert');
const { startAssessment, rateAll, scoreAssessment } = require('./flow-helpers');

test('calculating with unrated pillars flags them and scrolls to the first', async () => {
  const app = await startAssessment();
  app.ev("setSliderValue('linkedin', 5)");
  app.ev('handleCalculateScore()');
  assert.strictEqual(app.win.document.querySelectorAll('.slider-untouched-alert').length, 7);
  assert.deepStrictEqual(app.calls.scrolled, ['pillar-card-brand']);
  assert.match(app.toasts().join(), /Rate all pillars/);
  assert.strictEqual(app.ev('state.sessions.length'), 0);
});

test('rating a flagged pillar clears its flag', async () => {
  const app = await startAssessment();
  app.ev('handleCalculateScore()');
  app.ev("setSliderValue('brand', 5)");
  assert.ok(!app.$('pillar-card-brand').classList.contains('slider-untouched-alert'));
});

test('the score bubble reports what is left, then calculates', async () => {
  const app = await startAssessment();
  rateAll(app, [5, 5, 5, 5, 5, 5, 5, 0]);
  app.ev("state.touched.thought = false");
  app.ev('handleBubbleClick()');
  assert.match(app.toasts().join(), /Complete all ratings! 1 remaining\./);
  app.ev("setSliderValue('thought', 0)");
  app.ev('handleBubbleClick()');
  assert.strictEqual(app.ev('state.sessions.length'), 1);
  assert.ok(!app.$('screen-2').classList.contains('hidden'));
});

test('a calculated score is logged, starts a streak and is saved', async () => {
  const app = await scoreAssessment('professional', 5);
  const [session] = app.json('state.sessions');
  assert.deepStrictEqual([session.composite, session.grade, session.completed_actions], [50, 'D', []]);
  assert.strictEqual(session.timestamp, '2026-12-23T12:00:00.000Z');
  assert.strictEqual(app.ev('state.streak_days'), 1);
  assert.strictEqual(JSON.parse(app.win.localStorage.getItem('inbound_readiness_scorer_v1')).sessions.length, 1);
});

test('screens switch and the top bar shows from screen 1 on', async () => {
  const app = await startAssessment();
  const visible = () => ['screen-0', 'screen-1', 'screen-2', 'screen-3'].filter((id) => !app.$(id).classList.contains('hidden'));
  assert.deepStrictEqual(visible(), ['screen-1']);
  assert.ok(!app.$('main-top-bar').classList.contains('hidden'));
  assert.ok(!app.$('floating-score-bubble').classList.contains('hidden'));
  app.ev('transitionScreen(3)');
  assert.deepStrictEqual(visible(), ['screen-3']);
  assert.ok(app.$('floating-score-bubble').classList.contains('hidden'));
  app.ev('transitionScreen(0)');
  assert.deepStrictEqual(visible(), ['screen-0']);
  assert.ok(app.$('main-top-bar').classList.contains('hidden'));
  app.ev('transitionScreen(9)');
  assert.deepStrictEqual(visible(), []);
});

test('choosing a level selects its card and enables the start button', async () => {
  const app = await startAssessment('management');
  assert.ok(app.$('card-management').classList.contains('selected'));
  assert.strictEqual(app.$('btn-begin-assessment').textContent, 'Begin Assessment as Management →');
  assert.strictEqual(app.$('select-profile-dashboard').value, 'management');
  app.ev("handleProfileSelect('nothing')");
  assert.ok(!app.win.document.querySelector('.profile-card.selected'));
});

test('choosing a level after a role refreshes the roadmap', async () => {
  const app = await startAssessment();
  app.ev("onRoleSelected('Data Scientist')");
  assert.match(app.$('strategy-level-lbl').textContent, /Professional/);
  app.ev("state.profile = 'fresher'; handleProfileSelect('fresher')");
  assert.match(app.$('calendar-tab-content').textContent, /Personal Brand/);
});
