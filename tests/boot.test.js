const test = require('node:test');
const assert = require('node:assert');
const { createApp, wait, PILLAR_KEYS } = require('./inbound-harness');

const KEY = 'inbound_readiness_scorer_v1';
const saved = (extra = {}) => JSON.stringify({ sessions: [{ timestamp: '2026-12-01T10:00:00Z', composite: 61.5 }], ...extra });

test('loads every data table before first use', async () => {
  const app = await createApp();
  assert.strictEqual(app.ev('PILLARS.length'), 8);
  assert.strictEqual(app.ev('Object.keys(ROLE_EXPERT_SYSTEM).length'), 30);
  assert.strictEqual(app.ev('Object.keys(ACTIONS_DATABASE).length'), 8);
  assert.ok(app.$('resume-banner').classList.contains('hidden'));
});

test('removes the splash screen after its delay', async () => {
  const app = await createApp();
  assert.ok(app.$('splash-screen'));
  await wait(2200);
  assert.strictEqual(app.$('splash-screen'), null);
});

test('offers to resume a saved session', async () => {
  const app = await createApp({ [KEY]: saved() });
  assert.ok(!app.$('resume-banner').classList.contains('hidden'));
  assert.match(app.$('resume-banner-msg').textContent, /composite score of 61.5\/100/);
});

test('ignores saved data with no sessions or no content', async () => {
  for (const value of [JSON.stringify({ sessions: [] }), 'null', '{}']) {
    const app = await createApp({ [KEY]: value });
    assert.ok(app.$('resume-banner').classList.contains('hidden'));
  }
});

test('survives unreadable saved data', async () => {
  const errors = [];
  const app = await createApp({ [KEY]: '{oops' }, { setup: (win) => (win.console.error = (...a) => errors.push(a)) });
  assert.ok(app.$('resume-banner').classList.contains('hidden'));
  assert.strictEqual(errors.length, 1);
});

test('warns when local storage is unavailable', async () => {
  const app = await createApp({}, { setup: (win) => (win.Storage.prototype.setItem = () => { throw new Error('quota'); }) });
  assert.ok(!app.$('ls-alert').classList.contains('hidden'));
  app.ev('saveStateToLocal()');
  assert.strictEqual(app.win.localStorage.getItem(KEY), null);
});

test('reports a data file that cannot be loaded', async () => {
  for (const fetch of ['status', 'reject']) {
    const errors = [];
    const app = await createApp({}, { fetch, setup: (win) => (win.console.error = (...a) => errors.push(a)) });
    assert.match(app.toasts().join(), /Could not load the scoring data/);
    assert.strictEqual(errors.length, 1);
  }
});

test('keeps state helpers in step with the pillar list', async () => {
  const app = await createApp();
  assert.deepStrictEqual(app.json('PILLARS.map((p) => p.key)'), PILLAR_KEYS);
  assert.deepStrictEqual(app.json('Object.keys(createState().scores)'), PILLAR_KEYS);
});
