// Test helper: opens index.html in jsdom, runs every js/ file once and serves data/*.json to fetch.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const indexHtml = read('index.html');
const files = [...indexHtml.matchAll(/<script src="(js\/[^"]+)"/g)].map((m) => m[1]);
const compiled = files.map((file) => new vm.Script(read(file), { filename: join(root, file) }));
const html = indexHtml.replace(/<script[\s\S]*?<\/script>/g, '');
const NOW = Date.UTC(2026, 11, 23, 12, 0, 0);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stubBrowser(win, opts, calls) {
  const RealDate = win.Date;
  win.__now = NOW;
  win.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [win.__now])); }
    static now() { return win.__now; }
  };
  win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
  win.scrollTo = () => {};
  win.Element.prototype.scrollIntoView = function () { calls.scrolled.push(this.id); };
  win.HTMLCanvasElement.prototype.getContext = function () { return calls.ctx; };
  win.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ width: 400, height: 200 });
  win.open = () => ({ document: { write: (h) => calls.written.push(h), close() {} }, focus() {}, print: () => calls.written.push('PRINT') });
  Object.defineProperty(win.navigator, 'clipboard', { value: { writeText: (t) => (calls.clip.push(t), opts.clipFails ? Promise.reject(new Error('no')) : Promise.resolve()) } });
  win.fetch = (url) => {
    if (opts.fetch === 'reject') return Promise.reject(new Error('offline'));
    return Promise.resolve({ ok: opts.fetch !== 'status', json: () => Promise.resolve(win.JSON.parse(read(url))) });
  };
}

/** Opens the page. `storage` seeds localStorage; `opts.fetch` is 'reject' or 'status' to fail loading. */
async function createApp(storage = {}, opts = {}) {
  const ops = [];
  const ctx = new Proxy({}, { get: (_, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: (...a) => ops.push(['stop', ...a]) }) : (...a) => ops.push([k, ...a])), set: (_, k, v) => (ops.push(['set', k, String(v)]), true) });
  const calls = { written: [], clip: [], scrolled: [], ops, ctx };
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true });
  const win = dom.window;
  Object.entries(storage).forEach(([k, v]) => win.localStorage.setItem(k, v));
  stubBrowser(win, opts, calls);
  if (opts.setup) opts.setup(win);
  const context = dom.getInternalVMContext();
  compiled.forEach((script) => script.runInContext(context));
  await wait(20);
  const $ = (id) => win.document.getElementById(id);
  return { dom, win, calls, $, ev: (code) => win.eval(code), json: (code) => JSON.parse(JSON.stringify(win.eval(code))), toasts: () => [...win.document.querySelectorAll('.toast')].map((t) => t.textContent) };
}

const PILLAR_KEYS = ['linkedin', 'brand', 'portfolio', 'aitools', 'content', 'network', 'hidden', 'thought'];
module.exports = { createApp, wait, files, read, root, NOW, PILLAR_KEYS };
