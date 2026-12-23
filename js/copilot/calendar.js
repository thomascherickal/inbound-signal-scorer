/* ════ 10-WEEK CONTENT CALENDAR (templates live in data/calendar.json) ════ */
function fillPlaceholders(text, values) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, name) => values[name]);
}

function generateDynamicCalendar(role, profileKey) {
  const ctx = buildExpertContext(role);
  const plan = CALENDAR_PLANS[profileKey] || CALENDAR_PLANS.professional;
  return plan.map((week) => ({
    topic: fillPlaceholders(week.topic, ctx),
    format: fillPlaceholders(week.format, ctx),
    focus: fillPlaceholders(week.focus, ctx),
    action: fillPlaceholders(week.action, ctx),
  }));
}
