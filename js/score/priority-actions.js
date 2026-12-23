/* ════ PRIORITY ACTION ENGINE: which actions to show for the weakest pillars ════ */
function pillarDeficit(pillar, target) {
  const deficit = target - state.scores[pillar.key];
  return { pillar, deficit, factor: deficit * pillar.weight };
}

/** Pillars below benchmark, or the lowest scoring ones when none are. */
function deficitPillars() {
  const deficits = PILLARS.map((p) => pillarDeficit(p, pillarBenchmark(p))).filter((d) => d.deficit > 0);
  if (deficits.length === 0)
    return PILLARS.map((p) => pillarDeficit(p, 10)).filter((d) => d.deficit > 0);
  return deficits;
}

function priorityLabel(gap) {
  if (gap > 4) return 'Critical';
  return gap >= 2 ? 'High' : 'Medium';
}

function scoreBracket(score) {
  if (score >= 8.5) return '9-10';
  if (score >= 6.5) return '7-8';
  if (score >= 4.5) return '5-6';
  return score >= 2.5 ? '3-4' : '0-2';
}

function generatePriorityActionsList() {
  const ranked = deficitPillars().sort((a, b) => b.factor - a.factor);
  const actionList = [];

  ranked.slice(0, 3).forEach(({ pillar }) => {
    const score = state.scores[pillar.key];
    const priority = priorityLabel(pillarBenchmark(pillar) - score);
    const templates = (ACTIONS_DATABASE[pillar.key] || {})[scoreBracket(score)] || [];
    templates.forEach((t) => {
      actionList.push({
        ...t,
        priority,
        pillarId: pillar.id,
        pillarName: pillar.name,
        pillarKey: pillar.key,
        pillarWeight: pillar.weight,
      });
    });
  });

  return actionList.slice(0, 10); // Max 10 actions total in view
}
