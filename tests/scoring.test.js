const test = require('node:test');
const assert = require('node:assert');
const { createApp, PILLAR_KEYS } = require('./inbound-harness');

const setScores = (app, list) => app.ev(`${JSON.stringify(PILLAR_KEYS)}.forEach((k, i) => (state.scores[k] = ${JSON.stringify(list)}[i]))`);

test('the eight pillar weights add up to one', async () => {
  const app = await createApp();
  assert.ok(Math.abs(app.ev('PILLARS.reduce((sum, p) => sum + p.weight, 0)') - 1) < 1e-9);
});

test('composite score runs from 0 to 100', async () => {
  const app = await createApp();
  assert.strictEqual(app.ev('getCompositeScore()'), 0);
  setScores(app, Array(8).fill(10));
  assert.strictEqual(app.ev('getCompositeScore()'), 100);
  setScores(app, [5, 3, 8, 2, 6, 4, 7, 1]);
  assert.strictEqual(app.ev('getCompositeScore()'), 47.1);
});

test('grade letters change at 40, 55, 70 and 85', async () => {
  const app = await createApp();
  const grades = [[0, 'F'], [39.9, 'F'], [40, 'D'], [54.9, 'D'], [55, 'C'], [69.9, 'C'], [70, 'B'], [84.9, 'B'], [85, 'A'], [100, 'A']];
  grades.forEach(([score, grade]) => assert.strictEqual(app.ev(`getGradeLetter(${score})`), grade));
});

test('every grade has a title and a description', async () => {
  const app = await createApp();
  for (const grade of ['F', 'D', 'C', 'B', 'A']) {
    const details = app.json(`getGradeDetails('${grade}')`);
    assert.ok(details.title.startsWith(grade) && details.desc.length > 20);
  }
  assert.strictEqual(app.ev("getGradeDetails('Z')"), undefined);
});

test('status icons follow the score bands', async () => {
  const app = await createApp();
  const icons = [[0, '🔴'], [2.5, '🔴'], [2.6, '🟡'], [5, '🟡'], [5.1, '🟢'], [7.5, '🟢'], [7.6, '🔵'], [10, '🔵']];
  icons.forEach(([score, icon]) => assert.strictEqual(app.ev(`getStatusIcon(${score})`), icon));
});

test('the checklist count suggests a score range', async () => {
  const app = await createApp();
  const ranges = ['0 - 2', '3 - 4', '3 - 4', '5 - 6', '7 - 8', '9 - 10', '9 - 10'];
  ranges.forEach((range, count) => assert.strictEqual(app.ev(`getRecommendedScoreRange(${count})`), range));
});

test('interpretations cover the scale and say so when they do not', async () => {
  const app = await createApp();
  assert.match(app.ev('getPillarInterpretationText(PILLARS[0], 0)'), /<strong>.+<\/strong> — /);
  assert.match(app.ev('getPillarInterpretationText(PILLARS[0], 10)'), /<strong>/);
  assert.strictEqual(app.ev('getPillarInterpretationText(PILLARS[0], -5)'), 'No rating recorded.');
});

test('benchmarks depend on the experience level', async () => {
  const app = await createApp();
  const bench = (level, key) => app.ev(`state.profile = '${level}'; pillarBenchmark(pillarByKey('${key}'))`);
  assert.deepStrictEqual(['fresher', 'professional', 'management'].map((l) => bench(l, 'brand')), [6, 8, 8]);
  assert.deepStrictEqual(['fresher', 'professional', 'management'].map((l) => bench(l, 'linkedin')), [5, 6, 5]);
  assert.strictEqual(bench('', 'brand'), 5);
});

test('every pillar has actions for each of the five score brackets', async () => {
  const app = await createApp();
  const brackets = ['0-2', '3-4', '5-6', '7-8', '9-10'];
  for (const key of PILLAR_KEYS) {
    for (const bracket of brackets) assert.ok(app.ev(`ACTIONS_DATABASE.${key}['${bracket}'].length`) > 0, `${key} ${bracket}`);
  }
});

test('the streak starts, holds, grows and resets', async () => {
  const app = await createApp();
  const day = 86400000;
  app.ev('calculateStreak()');
  assert.deepStrictEqual(app.json('[state.streak_days, state.last_active]'), [1, '2026-12-23']);
  app.ev('calculateStreak()');
  assert.strictEqual(app.ev('state.streak_days'), 1);
  app.win.__now += day;
  app.ev('calculateStreak()');
  assert.strictEqual(app.ev('state.streak_days'), 2);
  app.win.__now += 3 * day;
  app.ev('calculateStreak()');
  assert.strictEqual(app.ev('state.streak_days'), 1);
});
