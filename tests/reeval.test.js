const test = require('node:test');
const assert = require('node:assert');
const { scoreAssessment } = require('./flow-helpers');
const { wait } = require('./inbound-harness');

const toScreen3 = async (scores = 2, level = 'professional') => {
  const app = await scoreAssessment(level, scores);
  app.ev('transitionScreen(3)');
  return app;
};
const firstButton = (app) => app.win.document.querySelector('.toggle-complete-btn');

test('completing an action asks for a new rating of the pillar', async () => {
  const app = await toScreen3();
  firstButton(app).click();
  assert.ok(app.$('reeval-modal').classList.contains('active'));
  assert.match(app.$('reeval-modal-body').textContent, /Nice work completing: "/);
  assert.match(app.$('modal-slider-title').textContent, /^Update [A-Z]+ score$/);
  assert.strictEqual(app.$('modal-slider-val-lbl').textContent, '2/10');
  app.ev("updateModalSliderLabel(6)");
  assert.strictEqual(app.$('modal-slider-val-lbl').textContent, '6/10');
});

test('an action missing from the database still opens the modal', async () => {
  const app = await toScreen3();
  app.ev("toggleActionComplete('no-such-action', 'brand')");
  assert.match(app.$('reeval-modal-body').textContent, /completing: this step!/);
});

test('confirming stores the completion, the new score and a log entry', async () => {
  const app = await toScreen3();
  const before = app.ev('getCompositeScore()');
  firstButton(app).click();
  app.$('modal-slider-range').value = '9';
  app.ev('confirmReevalScore()');
  const id = app.json('state.completed_actions')[0];
  assert.ok(id);
  assert.ok(app.ev('getCompositeScore()') > before);
  assert.strictEqual(app.ev('state.sessions.length'), 2);
  assert.deepStrictEqual(app.json('state.sessions[1].completed_actions'), [id]);
  assert.ok(!app.$('reeval-modal').classList.contains('active'));
  assert.match(app.toasts().join(), /Score updated! Composite increased from/);
  await wait(1000);
  assert.strictEqual(app.$('top-composite-score').textContent, app.ev('getCompositeScore()').toFixed(1));
});

test('confirming an action twice does not duplicate it', async () => {
  const app = await toScreen3();
  firstButton(app).click();
  app.ev('confirmReevalScore()');
  const id = app.json('state.completed_actions')[0];
  app.ev(`activeReevalActionId = '${id}'; activeReevalPillarKey = 'brand'; confirmReevalScore()`);
  assert.strictEqual(app.json('state.completed_actions').length, 1);
});

test('a completed action can be marked incomplete again', async () => {
  const app = await toScreen3();
  firstButton(app).click();
  app.ev('confirmReevalScore()');
  firstButton(app).click();
  assert.deepStrictEqual(app.json('state.completed_actions'), []);
  assert.match(app.toasts().join(), /Action marked as incomplete\./);
});

test('closing the modal or pressing Escape leaves the score unchanged', async () => {
  const app = await toScreen3();
  firstButton(app).click();
  app.ev('closeReevalModal()');
  assert.ok(!app.$('reeval-modal').classList.contains('active'));
  assert.strictEqual(app.ev('activeReevalActionId'), null);
  firstButton(app).click();
  app.$('history-drawer').classList.add('active');
  app.win.dispatchEvent(new app.win.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.ok(!app.$('reeval-modal').classList.contains('active'));
  assert.ok(!app.$('history-drawer').classList.contains('active'));
  app.win.dispatchEvent(new app.win.KeyboardEvent('keydown', { key: 'a' }));
  assert.deepStrictEqual(app.json('state.completed_actions'), []);
});
