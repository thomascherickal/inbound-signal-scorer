const test = require('node:test');
const assert = require('node:assert');
const { startAssessment, rateAll } = require('./flow-helpers');

test('screen 1 shows a card for each pillar with its checklist and slider', async () => {
  const app = await startAssessment('fresher');
  assert.strictEqual(app.win.document.querySelectorAll('.pillar-card').length, 8);
  const card = app.$('pillar-card-brand');
  assert.match(card.textContent, /Target Benchmark for FRESHER: 6\/10/);
  assert.ok(card.querySelectorAll('input[type=checkbox]').length >= 3);
  assert.strictEqual(card.querySelectorAll('.tick-label').length, 5);
  assert.strictEqual(app.$('top-progress-indicator').textContent, '0 of 8 rated');
});

test('an unset level shows the professional description', async () => {
  const app = await startAssessment('');
  const professional = app.ev("PILLARS[0].desc.professional");
  assert.ok(app.$('pillar-card-linkedin').textContent.includes(professional));
});

test('checking boxes sets the hint and moves the slider', async () => {
  const app = await startAssessment();
  const box = app.win.document.querySelector('input[data-pillar="brand"][data-index="0"]');
  box.checked = true;
  app.ev("handleDiagnosticChange(document.querySelector('input[data-pillar=\"brand\"][data-index=\"0\"]'))");
  assert.deepStrictEqual(app.json('state.checkboxes.brand'), [0]);
  assert.match(app.$('hint-brand').textContent, /3 - 4/);
  assert.strictEqual(app.$('slider-brand').value, String(app.ev('state.scores.brand')));
  app.ev("handleDiagnosticChange(document.querySelector('input[data-pillar=\"brand\"][data-index=\"0\"]'))");
  assert.deepStrictEqual(app.json('state.checkboxes.brand'), [0]);
  box.checked = false;
  app.ev("handleDiagnosticChange(document.querySelector('input[data-pillar=\"brand\"][data-index=\"0\"]'))");
  assert.deepStrictEqual(app.json('state.checkboxes.brand'), []);
  assert.strictEqual(app.ev('state.scores.brand'), 0);
});

test('moving a slider updates every label for that pillar', async () => {
  const app = await startAssessment();
  app.ev("handleSliderMove('portfolio', '7.5')");
  assert.strictEqual(app.$('val-label-portfolio').textContent, '7.5/10');
  assert.strictEqual(app.$('status-icon-portfolio').textContent, '🟢');
  assert.strictEqual(app.$('weighted-portfolio').textContent, '11.3');
  assert.match(app.$('interpret-portfolio').textContent, /Interpretation: /);
  assert.strictEqual(app.ev('state.touched.portfolio'), true);
  assert.strictEqual(app.$('top-composite-score').textContent, '11.3');
  assert.strictEqual(app.$('bubble-score-num').textContent, '11.3');
});

test('committing a rating saves it and counts the rated pillars', async () => {
  const app = await startAssessment();
  app.ev("setSliderValue('brand', 4)");
  assert.strictEqual(app.$('top-progress-indicator').textContent, '1 of 8 rated');
  assert.strictEqual(JSON.parse(app.win.localStorage.getItem('inbound_readiness_scorer_v1')).scores.brand, 4);
  rateAll(app, 5);
  assert.strictEqual(app.$('top-progress-indicator').textContent, '8 of 8 rated');
});

test('the score bubble pulses when the score changes', async () => {
  const app = await startAssessment();
  app.ev("setSliderValue('brand', 4)");
  assert.ok(app.$('floating-score-bubble').classList.contains('pulse'));
  await new Promise((r) => setTimeout(r, 450));
  assert.ok(!app.$('floating-score-bubble').classList.contains('pulse'));
});

test('saved checklist ticks come back when screen 1 is drawn again', async () => {
  const app = await startAssessment();
  app.ev('state.checkboxes.linkedin = [0, 2]; renderScreen1Pillars()');
  const ticked = [...app.$('pillar-card-linkedin').querySelectorAll('input:checked')].map((b) => b.dataset.index);
  assert.deepStrictEqual(ticked, ['0', '2']);
  assert.match(app.$('hint-linkedin').textContent, /3 - 4/);
});

test('a checklist of six items maps one tick to 1.7 and two to 3.3', async () => {
  const app = await startAssessment();
  const tick = (index) => {
    app.win.document.querySelector(`input[data-pillar="linkedin"][data-index="${index}"]`).checked = true;
    app.ev(`handleDiagnosticChange(document.querySelector('input[data-pillar="linkedin"][data-index="${index}"]'))`);
    return app.ev('state.scores.linkedin');
  };
  assert.deepStrictEqual([tick(0), tick(1)], [1.7, 3.3]);
});
