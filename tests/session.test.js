const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('./inbound-harness');
const { scoreAssessment } = require('./flow-helpers');

const KEY = 'inbound_readiness_scorer_v1';

test('resuming restores the saved state and opens the dashboard', async () => {
  const first = await scoreAssessment('professional', 5);
  first.ev("onRoleSelected('Data Scientist')");
  const saved = first.win.localStorage.getItem(KEY);
  const app = await createApp({ [KEY]: saved });
  app.ev('resumePreviousSession()');
  assert.ok(app.$('resume-banner').classList.contains('hidden'));
  assert.ok(!app.$('screen-2').classList.contains('hidden'));
  assert.strictEqual(app.$('dashboard-score-num').textContent, '50.0');
  assert.ok(app.$('card-professional').classList.contains('selected'));
  assert.strictEqual(app.$('select-role').value, 'Data Scientist');
  assert.strictEqual(app.$('suggested-posts-container').children.length, 10);
});

test('resuming without a generated roadmap leaves the hub alone', async () => {
  const first = await scoreAssessment('management', 5);
  const app = await createApp({ [KEY]: first.win.localStorage.getItem(KEY) });
  app.ev('resumePreviousSession()');
  assert.strictEqual(app.$('suggested-posts-container').children.length, 0);
  assert.ok(!app.$('screen-2').classList.contains('hidden'));
});

test('resuming with nothing saved does nothing', async () => {
  const app = await createApp();
  app.ev('resumePreviousSession()');
  assert.ok(!app.$('screen-0').classList.contains('hidden'));
});

test('starting fresh clears the saved session and the choices made', async () => {
  const first = await scoreAssessment('professional', 5);
  first.ev("onRoleSelected('Data Scientist')");
  const app = await createApp({ [KEY]: first.win.localStorage.getItem(KEY) });
  app.ev("handleProfileSelect('professional')");
  app.ev('resetStateAndNew()');
  assert.strictEqual(app.win.localStorage.getItem(KEY), null);
  assert.deepStrictEqual(app.json('state'), app.json('createState()'));
  assert.ok(app.$('resume-banner').classList.contains('hidden'));
  assert.ok(app.$('copilot-results').classList.contains('hidden'));
  assert.strictEqual(app.$('select-role').value, '');
  assert.strictEqual(app.$('btn-begin-assessment').disabled, true);
  assert.ok(!app.win.document.querySelector('.profile-card.selected'));
  assert.ok(!app.$('screen-0').classList.contains('hidden'));
  assert.match(app.toasts().join(), /Session reset\. Starting fresh\./);
});

test('toasts disappear by themselves', async () => {
  const app = await createApp();
  app.ev("showToast('hello', 20)");
  assert.deepStrictEqual(app.toasts(), ['✨ hello']);
  await new Promise((r) => setTimeout(r, 400));
  assert.deepStrictEqual(app.toasts(), []);
});
