/* ════ SUGGESTED POSTS (templates live in data/copilot.json) ════ */
function toTitleCase(str) {
  const minorWords = /^(a|an|and|as|at|but|by|en|for|if|in|of|on|or|the|to|v\.?|via|vs\.?|with)$/i;
  return str.toLowerCase().replace(/([^\s:\-]+)/g, (match, word, index, full) => {
    if (index > 0 && index + word.length < full.length && minorWords.test(word)) {
      return word.toLowerCase();
    }
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
}

const POST_PLACEHOLDERS = {
  Theme: 'theme', Role: 'parsedRole',
  Tool0: 't0', Tool1: 't1', Tool2: 't2', Tool3: 't3',
  Keyword0: 'k0', Keyword1: 'k1', Keyword2: 'k2', Keyword3: 'k3', Keyword4: 'k4',
};

function fillPostTemplate(template, ctx) {
  return template.replace(/\[(\w+)\]/g, (whole, name) =>
    POST_PLACEHOLDERS[name] ? ctx[POST_PLACEHOLDERS[name]] : whole);
}

function generateCopilotContent(role) {
  const ctx = buildExpertContext(role);
  const profileKey = state.profile || 'professional';
  const { templates, formats, lengths } = COPILOT_DATA;
  const levelTemplates = templates[profileKey] || templates.professional;
  const levelFormats = formats[profileKey] || formats.professional;
  const levelLengths = lengths[profileKey] || lengths.professional;

  const suggested = Array.from({ length: 10 }, (_, i) => ({
    id: `copilot_post_${i + 1}`,
    title: toTitleCase(ctx.suggested[i % ctx.suggested.length] || `Content Blueprint ${i + 1}`),
    type: levelFormats[i],
    length: levelLengths[i],
    summary: fillPostTemplate(levelTemplates[i % levelTemplates.length], ctx),
  }));

  return {
    retrieved: [],
    suggested,
    calendar: generateDynamicCalendar(ctx.parsedRole, profileKey),
  };
}
