// Shared steps for UI tests: drive the page the way a visitor would.
const { createApp, PILLAR_KEYS } = require('./inbound-harness');

/** Opens the page with a level chosen and screen 1 rendered. */
async function startAssessment(level = 'professional', storage = {}, opts = {}) {
  const app = await createApp(storage, opts);
  app.ev(`handleProfileSelect('${level}')`);
  app.ev('transitionScreen(1)');
  return app;
}

/** Rates every pillar with the given scores (one number or eight). */
function rateAll(app, scores) {
  const list = Array.isArray(scores) ? scores : Array(8).fill(scores);
  PILLAR_KEYS.forEach((key, i) => app.ev(`setSliderValue('${key}', ${list[i]})`));
}

/** Rates every pillar and calculates, landing on screen 2. */
async function scoreAssessment(level, scores, storage, opts) {
  const app = await startAssessment(level, storage, opts);
  rateAll(app, scores);
  app.ev('handleCalculateScore()');
  return app;
}

module.exports = { startAssessment, rateAll, scoreAssessment };
