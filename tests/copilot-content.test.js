const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('./inbound-harness');

const LEVELS = ['fresher', 'professional', 'management'];

test('every role yields ten posts for every level', async () => {
  const app = await createApp();
  const roles = app.json('Object.keys(ROLE_EXPERT_SYSTEM)');
  assert.strictEqual(roles.length, 30);
  for (const level of LEVELS) {
    for (const role of roles) {
      const out = app.json(`state.profile = '${level}'; generateCopilotContent(${JSON.stringify(role)})`);
      assert.strictEqual(out.suggested.length, 10, `${level} ${role}`);
      out.suggested.forEach((post, i) => {
        assert.strictEqual(post.id, `copilot_post_${i + 1}`);
        assert.ok(post.title && post.type && post.length && post.summary);
        assert.doesNotMatch(post.summary, /\[(Theme|Role|Tool\d|Keyword\d)\]/);
      });
      assert.strictEqual(out.calendar.length, 10);
    }
  }
});

test('placeholders are filled from the role', async () => {
  const app = await createApp();
  const out = app.json("state.profile = 'fresher'; generateCopilotContent('Data Scientist')");
  const { theme, tools } = app.json("ROLE_EXPERT_SYSTEM['Data Scientist']");
  assert.ok(out.suggested[0].summary.includes('Data Scientist'));
  assert.ok(out.suggested.some((p) => p.summary.includes(theme) || p.summary.includes(tools[0])));
});

test('unknown placeholders are left alone', async () => {
  const app = await createApp();
  app.ev("COPILOT_DATA.templates.professional[0] = 'Hello [Role] [Nope]'");
  const out = app.json("state.profile = 'professional'; generateCopilotContent('Data Scientist')");
  assert.strictEqual(out.suggested[0].summary, 'Hello Data Scientist [Nope]');
});

test('a missing role or level falls back to sensible defaults', async () => {
  const app = await createApp();
  const dflt = app.json("state.profile = ''; generateCopilotContent()");
  assert.ok(dflt.suggested[0].summary.includes('Full-Stack Developer'));
  assert.deepStrictEqual(dflt, app.json("state.profile = 'professional'; generateCopilotContent('Full-Stack Developer')"));
  const unknown = app.json("generateCopilotContent('No Such Role')");
  assert.ok(unknown.suggested[0].summary.includes('No Such Role'));
  assert.deepStrictEqual(app.json("state.profile = 'other'; generateDynamicCalendar('Data Scientist', 'other')"),
    app.json("generateDynamicCalendar('Data Scientist', 'professional')"));
});

test('a role with no details uses generic keywords and tools', async () => {
  const app = await createApp();
  app.ev("ROLE_EXPERT_SYSTEM.Bare = {}");
  const ctx = app.json("buildExpertContext('Bare')");
  assert.deepStrictEqual([ctx.theme, ctx.t0, ctx.t3, ctx.k0, ctx.k4, ctx.suggested],
    ['advanced professional systems architecture', 'Enterprise Tools', 'Enterprise Tools', 'System Design', 'Inbound Authority', []]);
  const out = app.json("state.profile = 'professional'; generateCopilotContent('Bare')");
  assert.strictEqual(out.suggested[3].title, 'Content Blueprint 4');
});

test('empty keyword and tool lists use the built-in phrases', async () => {
  const app = await createApp();
  app.ev("ROLE_EXPERT_SYSTEM.Empty = { keywords: [], tools: [] }");
  const ctx = app.json("buildExpertContext('Empty')");
  assert.deepStrictEqual([ctx.t0, ctx.t1, ctx.t2, ctx.t3, ctx.k0, ctx.k1, ctx.k2, ctx.k3, ctx.k4],
    ['Advanced Telemetry', 'Custom Pipelines', 'Enterprise Frameworks', 'Decoupled Integration', 'Architecture', 'Optimization', 'System Scaling', 'Security Control', 'Data Verification']);
});

test('short keyword and tool lists repeat their first entries', async () => {
  const app = await createApp();
  app.ev("ROLE_EXPERT_SYSTEM.Short = { keywords: ['A'], tools: ['T'] }");
  const ctx = app.json("buildExpertContext('Short')");
  assert.deepStrictEqual([ctx.k0, ctx.k1, ctx.k2, ctx.k3, ctx.k4, ctx.t0, ctx.t1, ctx.t3],
    ['A', 'Optimization', 'System Scaling', 'A', 'Data Verification', 'T', 'Custom Pipelines', 'T']);
  app.ev("ROLE_EXPERT_SYSTEM.Two = { keywords: ['A', 'B'], tools: ['T'] }");
  assert.strictEqual(app.ev("buildExpertContext('Two').k4"), 'B');
});

test('calendar placeholders are filled and titles are cased', async () => {
  const app = await createApp();
  for (const level of LEVELS) {
    app.json(`generateDynamicCalendar('Data Scientist', '${level}')`).forEach((week) =>
      assert.doesNotMatch(JSON.stringify(week), /\{\{/));
  }
  assert.strictEqual(app.ev("toTitleCase('the art OF war: a guide to the end')"), 'The Art of War: a Guide to the End');
});
