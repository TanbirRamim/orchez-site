// Renders the download parts of the site from platforms.json.
// Used twice: by scripts/build.mjs to write the static HTML, and in the browser to show
// the visitor's own system first. No dependencies, so both can import it as is.

const ICONS = {
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'square-terminal': '<path d="m7 11 2-2-2-2"/><path d="M11 13h4"/><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>',
  'pencil-line': '<path d="M13 21h8"/><path d="m15 5 4 4"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  'square-kanban': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 7v7"/><path d="M12 7v4"/><path d="M16 7v9"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'app-window': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M14 4v4"/><path d="M18 4v4"/><path d="M2 8h20"/>',
};

export function icon(name, size = 16, cls = '') {
  return `<svg class="ico${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The app's own task-status glyphs: Done, In review, Planning (dashed) and To do. */
const GLYPH = {
  available: '<circle cx="7" cy="7" r="6.5" class="g-fill-green"/><path d="M4.4 7.2l1.8 1.8 3.5-3.7" fill="none" class="g-stroke-bg" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  beta: '<circle cx="7" cy="7" r="5.75" fill="none" stroke-width="1.5" class="g-stroke-amber"/><path d="M7 7 L7 3.75 A3.25 3.25 0 1 1 3.750 7.000 Z" class="g-fill-amber"/>',
  untested: '<circle cx="7" cy="7" r="5.75" fill="none" stroke-width="1.5" class="g-stroke-3" stroke-dasharray="2.2 2.3"/>',
  coming: '<circle cx="7" cy="7" r="5.75" fill="none" stroke-width="1.5" class="g-stroke-3"/>',
};

export const STATUS = {
  available: 'Available',
  beta: 'Beta',
  untested: 'Not tested',
  coming: 'Coming soon',
};

export function glyph(status) {
  return `<svg class="glyph" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">${GLYPH[status]}</svg>`;
}

function statusTag(status) {
  return `<span class="state state-${status}">${glyph(status)}<span>${STATUS[status]}</span></span>`;
}

const live = (cell) => cell.status === 'available' || cell.status === 'beta';
const ready = (cell) => live(cell) && (cell.downloads || []).some((d) => d.url);

export function platformById(data, id) {
  return data.platforms.find((p) => p.id === id) || data.platforms[0];
}

/** Best guess at the visitor's system. Phones and anything unknown get macOS, the tested one. */
export function detectOs(nav) {
  if (!nav) return null;
  const p = ((nav.userAgentData && nav.userAgentData.platform) || nav.platform || '') + ' ' + (nav.userAgent || '');
  if (/iPhone|iPad|Android/i.test(p)) return null;
  if (/Win/i.test(p)) return 'windows';
  if (/Mac/i.test(p)) return 'macos';
  if (/Linux|X11|CrOS/i.test(p)) return 'linux';
  return null;
}

export function copyBox(command, id, label = 'Copy the command') {
  return `<div class="command" role="group" aria-label="Command">
  <code class="command-text" id="${id}"><span class="command-p" aria-hidden="true">$</span> ${esc(command)}</code>
  <button class="command-copy" type="button" data-copy="${id}" aria-label="${esc(label)}">${icon('copy', 15, 'i-copy')}${icon('check', 15, 'i-check')}</button>
</div>`;
}

function terminalLine(data, p) {
  const t = p.terminal;
  const req = `Needs ${data.kinds.terminal.requires}.`;
  if (t.status === 'available') return `${req} Tested on ${p.name}.`;
  if (t.status === 'beta') return `${req} Beta on ${p.name}: tests pass, no full run by hand yet.`;
  if (t.status === 'untested') return `${req} Not tested on ${p.name} yet, so it might not work.`;
  return `${req}`;
}

/** The first thing on the home page and /download: what this visitor can do right now. */
export function heroActions(data, osId, idPrefix = 'hero') {
  const p = platformById(data, osId);
  const term = data.kinds.terminal;
  const desk = p.desktop;
  const more = idPrefix === 'dl'
    ? `<a class="button button-quiet" href="#install">Install steps ${icon('arrow-right', 15)}</a>`
    : `<a class="button button-quiet" href="/download/#${p.id}">All platforms ${icon('arrow-right', 15)}</a>`;
  let actions;
  if (ready(desk)) {
    actions = `<a class="button button-strong button-lg" href="/download/#${p.id}">${icon('download', 16)}<span>Download for ${esc(p.name)}</span></a>
${copyBox(term.command, idPrefix + '-cmd')}`;
  } else {
    actions = `${copyBox(term.command, idPrefix + '-cmd')}
${more}`;
  }
  const deskLine = ready(desk)
    ? `The desktop app is ${desk.status === 'beta' ? 'in beta' : 'ready'} for ${esc(p.name)}.`
    : `The desktop app is coming soon. <a href="${data.releasesUrl}">Watch releases</a>`;
  return `<div class="get" data-os="${p.id}">
<div class="get-actions">${actions}</div>
<p class="get-note">${esc(terminalLine(data, p))} ${deskLine}</p>
</div>`;
}

function cellAction(data, p, kind) {
  const c = p[kind];
  if (kind === 'desktop' && !ready(c)) {
    return `<a class="cell-link" href="${data.releasesUrl}">${icon('bell', 14)}<span>Watch releases<span class="sr-only"> for the ${esc(p.name)} desktop app</span></span></a>`;
  }
  if (kind === 'desktop') {
    return c.downloads
      .filter((d) => d.url)
      .map((d) => `<a class="cell-link cell-dl" href="${esc(d.url)}">${icon('download', 14)}<span>${esc(d.label)} <span class="cell-file">${esc(d.file)}</span></span></a>`)
      .join('');
  }
  return `<a class="cell-link" href="/download/#${p.id}">${icon('arrow-right', 14)}<span>Install steps<span class="sr-only"> for ${esc(p.name)}</span></span></a>`;
}

/** A table of every system against both ways to run Orchez. */
export function matrix(data) {
  // What works comes first: the terminal, until a desktop build ships somewhere.
  const kinds = data.platforms.some((p) => live(p.desktop)) ? ['desktop', 'terminal'] : ['terminal', 'desktop'];
  const head = kinds
    .map((k) => `<th scope="col"><span class="mx-kind">${icon(k === 'desktop' ? 'app-window' : 'square-terminal', 16)}${esc(data.kinds[k].name)}</span></th>`)
    .join('');
  const rows = data.platforms
    .map(
      (p) => `<tr data-os="${p.id}">
<th scope="row"><span class="mx-os">${esc(p.name)}</span><span class="mx-you" hidden>Your system</span></th>
${kinds
  .map(
    (k) => `<td class="mx-cell mx-${p[k].status}" data-kind="${esc(data.kinds[k].name)}">
${statusTag(p[k].status)}
<p class="mx-note">${esc(p[k].note)}</p>
<div class="mx-act">${cellAction(data, p, k)}</div>
</td>`,
  )
  .join('\n')}
</tr>`,
    )
    .join('\n');
  return `<div class="mx-wrap"><table class="mx">
<caption class="sr-only">Orchez on each system, as a desktop app and in a terminal</caption>
<thead><tr><td></td>${head}</tr></thead>
<tbody>
${rows}
</tbody>
</table></div>`;
}

const STEPS = {
  macos: {
    node: 'Install Node.js 22.13 or newer from <a href="https://nodejs.org/">nodejs.org</a>, or with Homebrew: <code>brew install node</code>.',
    git: 'git comes with Apple’s Command Line Tools. If <code>git --version</code> asks you to install them, say yes.',
    shell: 'In Terminal, run:',
  },
  windows: {
    node: 'Install Node.js 22.13 or newer from <a href="https://nodejs.org/">nodejs.org</a>, or <code>winget install OpenJS.NodeJS.LTS</code>.',
    git: 'Install Git for Windows from <a href="https://git-scm.com/downloads/win">git-scm.com</a>, or <code>winget install Git.Git</code>.',
    shell: 'In PowerShell, run:',
  },
  linux: {
    node: 'Install Node.js 22.13 or newer from <a href="https://nodejs.org/">nodejs.org</a> or a version manager such as nvm. Many distributions ship an older one, so check <code>node -v</code>.',
    git: 'Install git with your package manager, for example <code>sudo apt install git</code> or <code>sudo dnf install git</code>.',
    shell: 'In a terminal, run:',
  },
};

const DESKTOP_STEPS = {
  macos: [
    'Open the .dmg and drag Orchez into Applications.',
    'The first time you open it, macOS says it can’t check the app. Go to <b>System Settings</b> › <b>Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b>. You only do this once.',
  ],
  windows: [
    'Run the installer.',
    'If SmartScreen says “Windows protected your PC”, click <b>More info</b>, then <b>Run anyway</b>.',
  ],
  linux: [
    'AppImage: make it executable with <code>chmod +x Orchez-*.AppImage</code>, then open it.',
    'Or on Debian and Ubuntu: <code>sudo apt install ./orchez_*.deb</code>.',
  ],
};

function steps(list) {
  return `<ol class="steps">${list.map((s) => `<li>${s}</li>`).join('')}</ol>`;
}

/** The install steps for one system: the terminal path, then the desktop app. */
export function installPanel(data, p) {
  const s = STEPS[p.id];
  const t = p.terminal;
  const d = p.desktop;
  const termCaveat =
    t.status === 'untested'
      ? `<p class="aside">${icon('info', 16)}<span>${esc(t.note)} If something breaks, please add what you saw to <a href="${esc(t.issue)}">issue #${esc(t.issue.split('/').pop())}</a>.</span></p>`
      : t.status === 'beta'
        ? `<p class="aside">${icon('info', 16)}<span>${esc(t.note)} If you try it, tell us how it went in <a href="https://github.com/TanbirRamim/orchez/discussions">Discussions</a>.</span></p>`
        : '';
  const terminal = `<div class="ip-block">
<header class="ip-head"><h3 id="t-${p.id}">${icon('square-terminal', 18)}Terminal</h3>${statusTag(t.status)}</header>
${termCaveat}
${steps([s.node, s.git, `${s.shell}${copyBox(data.kinds.terminal.command, 'command-' + p.id)}`, 'Open <a href="http://localhost:4317">localhost:4317</a> in your browser. Pick “Demo (no AI)” to try a whole run for free, or an AI you’re signed in to.'])}
<p class="ip-foot">Stop it with Ctrl-C. Your runs stay in <code>~/.orchez</code>. To type <code>orchez</code> without npx, run <code>npm install -g orchez</code>.</p>
</div>`;
  let desktop;
  if (ready(d)) {
    desktop = `<div class="ip-block">
<header class="ip-head"><h3 id="d-${p.id}">${icon('app-window', 18)}Desktop app</h3>${statusTag(d.status)}</header>
<div class="ip-dls">${cellAction(data, p, 'desktop')}</div>
${steps(DESKTOP_STEPS[p.id])}
<p class="aside">${icon('info', 16)}<span><b>Why the warning?</b> Orchez is open source but not code-signed yet, so your system can’t match it to a verified developer. You can read the code, or <a href="${data.sourceUrl}">build it yourself from source</a>.</span></p>
</div>`;
  } else {
    desktop = `<div class="ip-block ip-coming">
<header class="ip-head"><h3 id="d-${p.id}">${icon('app-window', 18)}Desktop app</h3>${statusTag(d.status)}</header>
<p>${esc(d.note)} Until then, the terminal version does everything the app will.</p>
<h4 class="ip-sub">Planned downloads</h4>
<ul class="ip-planned">${(d.downloads || []).map((x) => `<li>${glyph('coming')}<span>${esc(x.label)}</span><span class="ip-file">${esc(x.file)}</span></li>`).join('')}</ul>
<p class="ip-foot"><a class="cell-link" href="${data.releasesUrl}">${icon('bell', 14)}<span>Watch releases on GitHub</span></a></p>
</div>`;
  }
  return `${terminal}\n${desktop}`;
}

/** Tabs for macOS, Windows and Linux. Without JavaScript every panel shows, one after another. */
export function installTabs(data) {
  const tabs = data.platforms
    .map((p, i) => `<a class="tab" role="tab" href="#${p.id}" id="tab-${p.id}" aria-controls="${p.id}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>${esc(p.name)}</a>`)
    .join('');
  const panels = data.platforms
    .map((p) => `<div class="tab-panel" role="tabpanel" id="${p.id}" aria-labelledby="tab-${p.id}" tabindex="-1">
<h2 class="panel-title">Orchez on ${esc(p.name)}</h2>
${installPanel(data, p)}
</div>`)
    .join('\n');
  return `<div class="tabs" data-tabs>
<div class="tablist" role="tablist" aria-label="Your system">${tabs}</div>
${panels}
</div>`;
}
