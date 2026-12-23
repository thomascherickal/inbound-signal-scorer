const test = require('node:test');
const assert = require('node:assert');
const { createApp, PILLAR_KEYS } = require('./inbound-harness');

const plan = (app, level, scores) => {
  const list = Array.isArray(scores) ? scores : Array(8).fill(scores);
  app.ev(`state.profile = '${level}'; ${JSON.stringify(PILLAR_KEYS)}.forEach((k, i) => (state.scores[k] = ${JSON.stringify(list)}[i]))`);
  return app.json('generatePriorityActionsList()');
};

test('a beginner gets critical actions for the three heaviest gaps', async () => {
  const app = await createApp();
  const actions = plan(app, 'fresher', 0);
  assert.ok(actions.length > 0 && actions.length <= 10);
  assert.ok(actions.every((a) => a.priority === 'Critical'));
  assert.ok(new Set(actions.map((a) => a.pillarKey)).size <= 3);
  assert.ok(actions[0].pillarWeight > 0 && actions[0].steps.length > 0);
});

test('the priority label follows the size of the gap', async () => {
  const app = await createApp();
  const label = (score) => plan(app, 'professional', [score, 10, 10, 10, 10, 10, 10, 10])[0].priority;
  assert.deepStrictEqual([0, 3.5, 5.5].map(label), ['Critical', 'High', 'Medium']);
});

test('the action bracket follows the current score', async () => {
  const app = await createApp();
  const bracketOf = (score) => {
    const first = plan(app, 'management', [score, 10, 10, 10, 10, 10, 10, 10])[0];
    return app.ev(`Object.entries(ACTIONS_DATABASE.linkedin).find(([, list]) => list.some((a) => a.id === '${first.id}'))[0]`);
  };
  const cases = [[0, '0-2'], [2.5, '3-4'], [4.5, '5-6'], [6.5, '7-8']];
  cases.forEach(([score, bracket]) => assert.strictEqual(bracketOf(score), bracket));
});

test('top scores still get suggestions from the weakest pillars', async () => {
  const app = await createApp();
  assert.deepStrictEqual(plan(app, 'fresher', 10), []);
  const atTarget = plan(app, 'fresher', [5, 6, 6, 6, 6, 6, 6, 6]);
  assert.ok(atTarget.length > 0 && atTarget.length <= 10);
  assert.ok(atTarget.every((a) => a.priority === 'Medium'));
});

test('an unknown level falls back to a benchmark of five', async () => {
  const app = await createApp();
  assert.strictEqual(plan(app, '', 4.9)[0].priority, 'Medium');
  assert.deepStrictEqual(plan(app, '', 10), []);
});

test('a missing action table is skipped instead of failing', async () => {
  const app = await createApp();
  app.ev("delete ACTIONS_DATABASE.linkedin");
  assert.ok(plan(app, 'fresher', [0, 10, 10, 10, 10, 10, 10, 10]).length === 0);
  app.ev("ACTIONS_DATABASE.linkedin = {}");
  assert.strictEqual(plan(app, 'fresher', [0, 10, 10, 10, 10, 10, 10, 10]).length, 0);
});

test('a near-perfect score draws from the top bracket', async () => {
  const app = await createApp();
  const actions = plan(app, 'fresher', 9);
  assert.ok(actions.length > 0);
  const top = app.json("Object.values(ACTIONS_DATABASE).flatMap((p) => p['9-10'].map((a) => a.id))");
  assert.ok(actions.every((a) => top.includes(a.id)));
});
