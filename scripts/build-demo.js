// Builds dist/asha-saathi-demo.html: the whole app (server logic included) in ONE
// file that runs in the browser with no server. The real server code in src/ is
// reused unchanged: tiny shims stand in for express, fs, path and crypto, and a
// fetch() interceptor sends /api/* calls to the same route handlers.
// Data is kept in the browser's localStorage.  Run: node scripts/build-demo.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

const modules = ['knowledge', 'language', 'llm', 'visit', 'server'].map(name => {
  let src = read(`src/${name}.js`);
  if (name === 'server') {
    src += "\nglobalThis.__reloadDb = () => { try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { /* empty */ } };\n";
  }
  return `__define(${JSON.stringify(name)}, function (module, exports, require) {\n${src}\n});`;
}).join('\n');

const runtime = `
(() => {
  const mods = {}, cache = {}, routes = [];
  const mem = {};
  const ls = {
    get(k) { try { const v = localStorage.getItem(k); return v === null ? mem[k] : v; } catch (e) { return mem[k]; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: memory only */ } }
  };
  function makeApp() {
    const add = method => (pattern, handler) => routes.push({ method, pattern, handler });
    return { use() {}, get: add('GET'), post: add('POST'), listen(port, cb) { if (cb) cb(); } };
  }
  const express = Object.assign(() => makeApp(), { json: () => null, static: () => null });
  const shims = {
    express,
    path: { join: (...a) => a.join('/').replace(/\\/+/g, '/'), dirname: p => p.split('/').slice(0, -1).join('/') || '/' },
    fs: {
      readFileSync(p) { const v = ls.get('asha.file:' + p); if (v === undefined || v === null) throw new Error('ENOENT'); return v; },
      writeFileSync(p, data) { ls.set('asha.file:' + p, data); },
      mkdirSync() {}
    },
    crypto: { randomBytes: n => ({ toString: () => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('') }) }
  };
  globalThis.process = globalThis.process || { env: {} };
  globalThis.__dirname = '/app/src';
  globalThis.__define = (name, fn) => { mods[name] = fn; };
  globalThis.require = function require(name) {
    if (shims[name]) return shims[name];
    const key = name.replace(/^\\.\\//, '').replace(/\\.js$/, '');
    if (cache[key]) return cache[key].exports;
    const module = { exports: {} };
    cache[key] = module;
    mods[key](module, module.exports, require);
    return module.exports;
  };
  function match(pattern, pathname) {
    const a = pattern.split('/'), b = pathname.split('/');
    if (a.length !== b.length) return null;
    const params = {};
    for (let i = 0; i < a.length; i++) {
      if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
      else if (a[i] !== b[i]) return null;
    }
    return params;
  }
  const realFetch = globalThis.fetch ? globalThis.fetch.bind(globalThis) : null;
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, 'http://local');
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = (init.method || 'GET').toUpperCase();
    if (globalThis.__reloadDb) globalThis.__reloadDb();
    for (const r of routes) {
      if (r.method !== method) continue;
      const params = match(r.pattern, url.pathname);
      if (!params) continue;
      return await new Promise(resolve => {
        let code = 200;
        const res = {
          status(c) { code = c; return res; },
          json(obj) { resolve(new Response(JSON.stringify(obj), { status: code, headers: { 'Content-Type': 'application/json' } })); }
        };
        const req = { body: init.body ? JSON.parse(init.body) : {}, query: Object.fromEntries(url.searchParams), params };
        Promise.resolve(r.handler(req, res)).catch(err => { code = 500; res.json({ error: String(err) }); });
      });
    }
    return new Response(JSON.stringify({ error: 'not found' }), { status: 404 });
  };
})();
`;

// Page: worker view + supervisor view in one file, switched by a toggle.
const indexHtml = read('public/index.html');
const supHtml = read('public/supervisor.html');
const workerBody = indexHtml.split('<body>')[1].split('<script')[0]
  .replace('<a class="chip ghost" href="/supervisor.html" target="_blank">Supervisor ↗</a>',
    '<button class="chip ghost" onclick="__showView(\'sup\')">Supervisor →</button>');
const supBody = supHtml.split('<body>')[1].split('<script')[0]
  .replace('<a class="chip ghost" href="/">Worker app</a>', '<button class="chip ghost" onclick="__showView(\'worker\')">← Worker app</button>');
const supJs = read('public/supervisor.js').replace('  load();\n  setInterval(load, 5000);', '  load();\n  setInterval(load, 3000);\n  window.__supLoad = load;');
const safe = s => s.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>ASHA Saathi · Live demo</title>
<style>
${read('public/styles.css')}
.demo-note { font-size: 12px; padding: 6px 16px; background: #eef6f5; color: #134e4a; }
</style>
</head>
<body>
<div class="demo-note">Live demo · sample data only · best in Chrome for voice</div>
<div id="workerView">${workerBody}</div>
<div id="supView" class="hidden">${supBody}</div>
<script>
window.__showView = v => {
  document.getElementById('workerView').classList.toggle('hidden', v !== 'worker');
  document.getElementById('supView').classList.toggle('hidden', v !== 'sup');
  if (v === 'sup' && window.__supLoad) window.__supLoad();
  window.scrollTo(0, 0);
};
${safe(runtime)}
${safe(modules)}
require('./server');
</script>
<script>
${safe(read('public/app.js'))}
</script>
<script>
${safe(supJs)}
</script>
</body>
</html>
`;

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'asha-saathi-demo.html'), html);
console.log('Wrote dist/asha-saathi-demo.html', (html.length / 1024).toFixed(0) + ' KB');
