/* ════ DATA TABLES: loaded from data/*.json before they are first needed ════ */
let PILLARS, ACTIONS_DATABASE, ROLE_EXPERT_SYSTEM, CALENDAR_PLANS, COPILOT_DATA, PALETTES, GRADES, PRINT_STYLES, COMPOSITE_BENCHMARKS;

function fetchJson(name) {
  return fetch(`data/${name}.json`).then((res) => {
    if (!res.ok) throw new Error(`Could not load data/${name}.json`);
    return res.json();
  });
}

function loadData() {
  const names = ['pillars', 'actions', 'roles', 'calendar', 'copilot', 'palettes', 'grades', 'styles', 'benchmarks'];
  return Promise.all(names.map(fetchJson)).then((tables) => {
    [PILLARS, ACTIONS_DATABASE, ROLE_EXPERT_SYSTEM, CALENDAR_PLANS, COPILOT_DATA, PALETTES, GRADES, PRINT_STYLES, COMPOSITE_BENCHMARKS] = tables;
  });
}
