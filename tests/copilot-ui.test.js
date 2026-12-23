const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('./inbound-harness');
const { startAssessment } = require('./flow-helpers');
const count = (app, id) => app.$(id).children.length;

test('before a role is chosen the strategy hub shows its placeholder', async () => {
  const app = await createApp();
  app.ev('renderCopilotResults()');
  assert.ok(app.$('copilot-results').classList.contains('hidden'));
  assert.ok(!app.$('strategy-hub-placeholder').classList.contains('hidden'));
  assert.ok(app.$('strategy-hub-active').classList.contains('hidden'));
});

test('choosing a role fills posts, blueprints and the ten-week calendar', async () => {
  const app = await startAssessment('fresher');
  app.$('select-copilot-level').value = 'fresher';
  app.ev("onRoleSelected('Data Scientist')");
  assert.ok(!app.$('copilot-results').classList.contains('hidden'));
  assert.ok(app.$('strategy-hub-placeholder').classList.contains('hidden'));
  assert.deepStrictEqual(['suggested-posts-container', 'suggested-blueprints-container', 'calendar-tab-content'].map((id) => count(app, id)), [10, 10, 10]);
  assert.strictEqual(app.$('strategy-role-lbl').textContent, 'Data Scientist');
  assert.strictEqual(app.$('strategy-level-lbl').textContent, 'Fresher');
  assert.match(app.$('suggested-blueprints-container').textContent, /Blueprint 1 · /);
  assert.match(app.$('calendar-tab-content').textContent, /Action Plan:/);
  assert.strictEqual(app.ev('state.copilotPosts.length'), 10);
  assert.strictEqual(app.ev('state.copilotGenerated'), true);
});

test('post cards cycle through the colour palette', async () => {
  const app = await startAssessment();
  app.ev("onRoleSelected('Data Scientist')");
  const first = app.$('suggested-posts-container').children[0];
  assert.ok(first.getAttribute('style').includes(app.ev('PALETTES.wp[0].left')));
  app.ev("PALETTES.wp.length = 3; renderCopilotResults()");
  const fourth = app.$('suggested-posts-container').children[3];
  assert.ok(fourth.getAttribute('style').includes(app.ev('PALETTES.wp[0].left')));
});

test('an unknown level label falls back to Professional', async () => {
  const app = await startAssessment('');
  app.ev("onRoleSelected('Data Scientist')");
  assert.strictEqual(app.$('strategy-level-lbl').textContent, 'Professional');
});

test('a generated copilot without a role leaves the calendar empty', async () => {
  const app = await startAssessment();
  app.ev("state.copilotGenerated = true; state.targetRole = ''; renderCopilotResults()");
  assert.strictEqual(count(app, 'calendar-tab-content'), 0);
});

test('changing the level on the welcome screen updates the roadmap', async () => {
  const app = await startAssessment('professional');
  app.ev("onCopilotLevelChanged('management')");
  assert.strictEqual(app.ev('state.profile'), 'management');
  assert.ok(app.$('card-management').classList.contains('selected'));
  assert.strictEqual(app.$('select-profile-dashboard').value, 'management');
  assert.strictEqual(app.ev('state.copilotPosts.length'), 0);
  app.ev("onRoleSelected('Data Scientist')");
  app.ev("onCopilotLevelChanged('fresher')");
  assert.match(app.$('suggested-posts-container').textContent, /student|learn/i);
  app.ev("onCopilotLevelChanged('unknown')");
  assert.ok(!app.win.document.querySelector('.profile-card.selected'));
});

test('changing the role on the dashboard syncs the other selectors and announces it', async () => {
  const app = await startAssessment('management');
  app.ev("onDashboardRoleChanged('Data Scientist')");
  assert.strictEqual(app.$('select-role').value, 'Data Scientist');
  assert.strictEqual(app.$('select-copilot-level').value, 'management');
  assert.match(app.toasts().join(), /Content roadmap updated for Data Scientist · management/);
});

test('dashboard changes refresh the action plan only while it is showing', async () => {
  const app = await startAssessment('professional');
  app.ev("onDashboardRoleChanged('Data Scientist')");
  assert.strictEqual(count(app, 'action-list-container'), 0);
  app.ev('transitionScreen(3)');
  const before = app.$('action-list-container').innerHTML;
  app.ev("onDashboardRoleChanged('Data Scientist')");
  app.ev("onDashboardProfileChanged('fresher')");
  assert.notStrictEqual(app.$('action-list-container').innerHTML, before);
  assert.match(app.toasts().join(), /Content roadmap updated for fresher level/);
});

test('changing level on the dashboard without a role stays quiet', async () => {
  const app = await startAssessment('professional');
  app.ev("onDashboardProfileChanged('management')");
  assert.deepStrictEqual(app.toasts(), []);
  assert.strictEqual(app.ev('state.copilotPosts.length'), 0);
  assert.strictEqual(app.$('dashboard-profile-lbl').textContent, 'MANAGEMENT');
});

test('a roadmap with no level chosen uses the professional calendar', async () => {
  const app = await startAssessment('');
  app.ev("state.profile = ''; state.targetRole = 'Data Scientist'; state.copilotGenerated = true; renderCopilotResults()");
  assert.strictEqual(count(app, 'calendar-tab-content'), 10);
  const first = app.json("generateDynamicCalendar('Data Scientist', 'professional')[0].topic");
  assert.ok(app.$('calendar-tab-content').textContent.includes(first));
});
