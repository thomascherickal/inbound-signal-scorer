const test = require('node:test');
const assert = require('node:assert');
const { scoreAssessment } = require('./flow-helpers');
const { wait } = require('./inbound-harness');

test('the report lists each pillar with its rating, weight and contribution', async () => {
  const app = await scoreAssessment('management', 5);
  app.ev('downloadReport()');
  const [html] = app.calls.written;
  assert.match(html, /<title>Inbound Readiness Report - MANAGEMENT<\/title>/);
  assert.match(html, /Pillar 1: LinkedIn Presence &amp; Posting Consistency|Pillar 1: LinkedIn Presence & Posting Consistency/);
  assert.match(html, /5\.0\/10/);
  assert.match(html, /20%/);
  assert.match(html, /10\.0 pts/);
  assert.match(html, /Grade: D/);
  assert.match(html, /50\.0<span/);
  assert.match(html, /No tasks checked complete yet\./);
  assert.match(html, /font-family: 'Segoe UI'/);
});

test('the report names completed actions, or their id when unknown', async () => {
  const app = await scoreAssessment('professional', 2);
  const title = app.ev('PILLARS.length && Object.values(ACTIONS_DATABASE.brand)[0][0].title');
  const id = app.ev('Object.values(ACTIONS_DATABASE.brand)[0][0].id');
  app.ev(`state.completed_actions = ['${id}', 'mystery-id']`);
  app.ev('downloadReport()');
  const html = app.calls.written[0];
  assert.ok(html.includes(`<li>✅ ${title}</li>`));
  assert.ok(html.includes('<li>✅ mystery-id</li>'));
});

test('the content plan needs the copilot first', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev('downloadPdfContentPlan()');
  assert.match(app.toasts().join(), /activate the AI Content Copilot first/);
  assert.deepStrictEqual(app.calls.written, []);
});

test('the content plan opens a print view with the calendar and articles', async () => {
  const app = await scoreAssessment('fresher', 5);
  app.ev("onRoleSelected('Data Scientist'); state.expertise = 'ML'");
  app.ev('downloadPdfContentPlan()');
  const html = app.calls.written[0];
  assert.match(html, /Content Plan - Data Scientist/);
  assert.match(html, /Target Career Role: Data Scientist \| Expertise: ML/);
  assert.strictEqual((html.match(/class="pdf-week-card"/g) || []).length, 10);
  assert.strictEqual((html.match(/class="pdf-article-card"/g) || []).length, 10);
  assert.match(html, /@media print/);
  assert.ok(!app.calls.written.includes('PRINT'));
  await wait(600);
  assert.strictEqual(app.calls.written[1], 'PRINT');
});

test('sharing copies the score text to the clipboard', async () => {
  const app = await scoreAssessment('professional', 5);
  app.ev('shareProgressText()');
  await wait(20);
  assert.deepStrictEqual(app.calls.clip, ['My Inbound Readiness Score: 50.0/100 (Grade: D) as a Professional.\nGet your score at: thomascherickal.com']);
  assert.match(app.toasts().join(), /Text block copied to clipboard!/);
});

test('a refused clipboard write is reported', async () => {
  const errors = [];
  const app = await scoreAssessment('management', 5, {}, { clipFails: true, setup: (win) => (win.console.error = (...a) => errors.push(a)) });
  app.ev('shareProgressText()');
  await wait(20);
  assert.match(app.toasts().join(), /Error copying/);
  assert.strictEqual(errors.length, 1);
});
