/* ════ EXPERT CONTEXT: role profile with safe fallbacks, shared by calendar and posts ════ */
const DEFAULT_ROLE = 'Full-Stack Developer';

function buildExpertContext(role) {
  const parsedRole = role || DEFAULT_ROLE;
  const profile = ROLE_EXPERT_SYSTEM[parsedRole] || ROLE_EXPERT_SYSTEM[DEFAULT_ROLE];
  const keywords = profile.keywords || ['System Design', 'Inbound Authority', 'Digital Branding'];
  const tools = profile.tools || ['Enterprise Tools', 'Analytical Dashboards', 'Modern Frameworks'];
  const [k0, k1, k2, k3, k4] = keywords;
  const [t0, t1, t2, t3] = tools;

  return {
    parsedRole,
    suggested: profile.suggested || [],
    theme: profile.theme || 'advanced professional systems architecture',
    t0: t0 || 'Advanced Telemetry',
    t1: t1 || 'Custom Pipelines',
    t2: t2 || 'Enterprise Frameworks',
    t3: t3 || t0 || 'Decoupled Integration',
    k0: k0 || 'Architecture',
    k1: k1 || 'Optimization',
    k2: k2 || 'System Scaling',
    k3: k3 || k0 || 'Security Control',
    k4: k4 || k1 || 'Data Verification',
  };
}
