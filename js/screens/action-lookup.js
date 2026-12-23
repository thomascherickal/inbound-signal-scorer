/* ════ ACTION LOOKUP ════ */
/** Title of an action by id (the last pillar holding it wins), or undefined. */
function findActionTitle(actId) {
  let title;
  Object.values(ACTIONS_DATABASE).forEach((brackets) => {
    for (const items of Object.values(brackets)) {
      const item = items.find((x) => x.id === actId);
      if (item) {
        title = item.title;
        break;
      }
    }
  });
  return title;
}
