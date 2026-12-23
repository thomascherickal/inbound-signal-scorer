const test = require('node:test');
const assert = require('node:assert');
const { scoreAssessment } = require('./flow-helpers');

const toScreen3 = async (scores = 2, level = 'professional') => {
  const app = await scoreAssessment(level, scores);
  app.ev('transitionScreen(3)');
  return app;
};
const firstButton = (app) => app.win.document.querySelector('.toggle-complete-btn');

test('screen 3 lists priority actions with steps, effort and impact', async () => {
  const app = await toScreen3();
  const cards = app.win.document.querySelectorAll('.action-card');
  assert.ok(cards.length > 0 && cards.length <= 10);
  assert.match(cards[0].textContent, /Why it matters:/);
  assert.match(cards[0].textContent, /Expected Impact: Pillar \+\d/);
  assert.ok(cards[0].querySelectorAll('.action-step-item').length > 0);
  assert.ok(app.win.document.querySelector('.priority-critical'));
});

test('every action carries a platform guide and shows it', async () => {
  const app = await toScreen3(0);
  const bad = app.json('Object.values(ACTIONS_DATABASE).flatMap(Object.values).flat().filter((a) => !a.integration || !a.integration.platform || !a.integration.steps.length || !a.steps.length)');
  assert.deepStrictEqual(bad, []);
  const guide = app.win.document.querySelector('.action-card .integration-box');
  assert.match(guide.querySelector('.integration-title').textContent, /Profile Integration \(.+\)/);
  assert.ok(guide.querySelectorAll('li').length > 0);
});

test('beating every benchmark shows the celebration instead', async () => {
  const app = await toScreen3(10);
  assert.match(app.$('action-list-container').textContent, /Exceptional Positioning Achieved/);
  assert.strictEqual(app.win.document.querySelectorAll('.action-card').length, 0);
});

test('the content roadmap card follows the copilot', async () => {
  const app = await toScreen3();
  assert.doesNotMatch(app.$('action-list-container').textContent, /AI Content Roadmap/);
  app.ev("onRoleSelected('Data Scientist')");
  app.ev('renderScreen3Actions()');
  const text = app.$('action-list-container').textContent;
  assert.match(text, /AI Content Roadmap — Data Scientist/);
  assert.match(text, /for the Professional experience level/);
  app.ev("state.targetRole = ''; state.profile = ''; renderScreen3Actions()");
  assert.match(app.$('action-list-container').textContent, /AI Content Roadmap — Your Role/);
});
