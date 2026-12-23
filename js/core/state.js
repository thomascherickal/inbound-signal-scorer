/* ════ APPLICATION STATE ════ */
const PILLAR_KEYS = ['linkedin', 'brand', 'portfolio', 'aitools', 'content', 'network', 'hidden', 'thought'];
const STORAGE_KEY = 'inbound_readiness_scorer_v1';

/** One value per pillar key, made by `make`. */
const perPillar = (make) => Object.fromEntries(PILLAR_KEYS.map((key) => [key, make()]));

function createState() {
  return {
    profile: '',
    scores: perPillar(() => 0),
    touched: perPillar(() => false),
    checkboxes: perPillar(() => []),
    completed_actions: [],
    sessions: [],
    streak_days: 0,
    last_active: '',
    expertise: '',
    linkedinUrl: '',
    targetRole: '',
    copilotGenerated: false,
    copilotPosts: [],
    retrievedPosts: [],
  };
}

let state = createState();
// Active state tracker for the re-evaluation modal
let activeReevalActionId = null;
let activeReevalPillarKey = null;

function isLocalStorageAvailable() {
  try {
    localStorage.setItem('__ls_test__', '__ls_test__');
    localStorage.removeItem('__ls_test__');
    return true;
  } catch (e) {
    return false;
  }
}

function saveStateToLocal() {
  if (isLocalStorageAvailable()) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
