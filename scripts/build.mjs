// Builds the site's HTML from src/ and platforms.json. No dependencies: `node scripts/build.mjs`.
// `node scripts/build.mjs --check` fails if the committed HTML is out of date.
//
// In src/pages/*.html:
//   <!--#include nav current="download" -->   src/partials/nav.html, with {{current}} filled in
//   <!--#icon arrow-right 16 -->              a Lucide icon
//   <!--#platforms hero os="macos" id="hero" -->  the get-it block for one system
//   <!--#platforms matrix -->                 every system against desktop app and terminal
//   <!--#platforms tabs -->                   install steps, one tab per system
//   <!--#platforms json -->                   platforms.json inlined for the browser
//   <!--#platforms version -->                the current version number
//   <!--#platforms demo -->                   the built replay's script and stylesheet (demo/assets)
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = await import(pathToFileURL(join(root, 'assets/platforms.mjs')).href);
const data = JSON.parse(readFileSync(join(root, 'platforms.json'), 'utf8'));
const check = process.argv.includes('--check');

const VALID = new Set(Object.keys(P.STATUS));
for (const p of data.platforms) {
  for (const k of ['desktop', 'terminal']) {
    if (!VALID.has(p[k].status)) throw new Error(`platforms.json: ${p.id}.${k}.status "${p[k].status}" is not one of ${[...VALID].join(', ')}`);
  }
  for (const d of p.desktop.downloads || []) {
    if (d.url && !/^https:\/\//.test(d.url)) throw new Error(`platforms.json: ${p.id} download URL must start with https://`);
  }
  if ((p.desktop.status === 'available' || p.desktop.status === 'beta') && !(p.desktop.downloads || []).some((d) => d.url)) {
    throw new Error(`platforms.json: ${p.id} desktop is "${p.desktop.status}" but has no download URL`);
  }
}

const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const OUT = { 'index.html': 'index.html', 'download.html': 'download/index.html', '404.html': '404.html', 'demo.html': 'demo/index.html' };

function render(src, depth = 0) {
  if (depth > 4) throw new Error('include loop');
  return src
    .replace(/<!--#include (\w+)([^>]*?)-->/g, (_, name, rest) => {
      const a = attrs(rest);
      let part = readFileSync(join(root, 'src/partials', name + '.html'), 'utf8');
      part = part.replace(/\{\{(\w+)\}\}/g, (__, k) => a[k] ?? '');
      // mark the current page in the nav
      if (a.current) part = part.replace(new RegExp(`(data-page="${a.current}")`, 'g'), '$1 aria-current="page"');
      return render(part, depth + 1).trimEnd();
    })
    .replace(/<!--#icon ([\w-]+)(?: (\d+))? -->/g, (_, n, s) => P.icon(n, Number(s || 16)))
    .replace(/<!--#platforms (\w+)([^>]*?)-->/g, (_, what, rest) => {
      const a = attrs(rest);
      if (what === 'hero') return P.heroActions(data, a.os || 'macos', a.id || 'hero');
      if (what === 'matrix') return P.matrix(data);
      if (what === 'tabs') return P.installTabs(data);
      if (what === 'version') return data.version;
      if (what === 'demo') {
        const files = readdirSync(join(root, 'demo/assets'));
        const js = files.filter((f) => /^index-.*\.js$/.test(f));
        const css = files.filter((f) => /^index-.*\.css$/.test(f));
        if (js.length !== 1 || css.length !== 1) throw new Error('demo/assets must hold exactly one index-*.js and one index-*.css');
        return `<link rel="stylesheet" crossorigin href="/demo/assets/${css[0]}">\n  <script type="module" crossorigin src="/demo/assets/${js[0]}"></script>`;
      }
      if (what === 'json') return `<script type="application/json" id="platforms-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
      throw new Error('unknown platforms block: ' + what);
    });
}

let stale = [];
for (const f of readdirSync(join(root, 'src/pages'))) {
  if (!OUT[f]) continue;
  const html = render(readFileSync(join(root, 'src/pages', f), 'utf8'));
  const dest = join(root, OUT[f]);
  let cur = null;
  try {
    cur = readFileSync(dest, 'utf8');
  } catch {}
  if (check) {
    if (cur !== html) stale.push(OUT[f]);
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  if (cur !== html) writeFileSync(dest, html);
  console.log((cur === html ? 'same  ' : 'wrote ') + OUT[f]);
}
if (check) {
  if (stale.length) {
    console.error('Out of date: ' + stale.join(', ') + '. Run node scripts/build.mjs');
    process.exit(1);
  }
  console.log('HTML is up to date with platforms.json and src/');
}
