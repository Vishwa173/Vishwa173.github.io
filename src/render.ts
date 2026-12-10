// Static markup for the page, rendered at build time so every word is in the HTML
// before any JavaScript or WebGL runs.
import { atlas, experience, interests, person, projectGroups, toolkit } from './data.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const arrow = `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const play = `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" fill="currentColor"/></svg>`;
const copyIco = `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;
const mark = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M7 25L16 5l9 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M9.5 19.5h13" stroke="#ff5a36" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="5" r="2.4" fill="currentColor"/></svg>`;

const ext = (href: string, label: string, cls = 'link') =>
  `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}${arrow}</a>`;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function hero() {
  return `
  <section class="ch ch-hero" id="top" data-ch="0" aria-label="Introduction">
    <div class="hero-copy">
      <p class="lede">CSE at NIT Trichy. Incoming Software Engineering Intern at Microsoft, Summer 2027. Building Atlas, a replicated key-value store in Go, from the disk up.</p>
      <div class="actions">
        <a class="btn btn-solid" href="mailto:${person.email}">Email me</a>
        ${ext(person.github, 'GitHub', 'btn')}
        ${ext(person.linkedin, 'LinkedIn', 'btn')}
      </div>
    </div>
    <h1 class="name" aria-label="${person.name}"><span aria-hidden="true">S&nbsp;Vishwa</span></h1>
    <p class="cue" aria-hidden="true"><span class="cue-line"></span>Scroll to step inside</p>
  </section>`;
}

function atlasChapter() {
  const goals = atlas.goals
    .map((g) => `<div class="${g.built ? 'built' : ''}"><dt>${esc(g.name)}<span>${g.built ? 'Built' : 'Target'}</span></dt><dd>${esc(g.text)}</dd></div>`)
    .join('');
  const done = atlas.steps.filter((s) => s.done).length;
  const steps = atlas.steps
    .map((s) =>
      s.done
        ? `<li class="done"><span>${esc(s.label)}</span><a href="${s.commit}" target="_blank" rel="noopener" aria-label="Commit for ${esc(s.label)}">${s.commit!.split('/').pop()!.slice(0, 7)}</a></li>`
        : `<li><span>${esc(s.label)}</span><em>Next</em></li>`,
    )
    .join('');
  return `
  <section class="ch" id="atlas" data-ch="1" aria-labelledby="atlas-h">
    <div class="panel">
      <h2 id="atlas-h">Atlas</h2>
      <p class="sub">A replicated key-value store in Go, built from the disk up</p>
      <p class="status"><span class="live" aria-hidden="true"></span>In progress · storage engine complete</p>
      <p class="body">${esc(atlas.summary)}</p>
      <p class="note in-room">On the screen: <code>wal.go</code> and the real <code>git log</code> from the repository.</p>
      <h3 class="minor">Design goals</h3>
      <dl class="goals">${goals}</dl>
      <div class="log">
        <h3 class="minor">Build log <span>${done} / ${atlas.steps.length}</span></h3>
        <ol>${steps}</ol>
      </div>
      ${ext(atlas.repo, 'Read the code', 'btn btn-solid')}
      ${scene('atlas')}
    </div>
  </section>`;
}

function workChapter() {
  const groups = projectGroups
    .filter((g) => g.title !== 'Games')
    .map(
      (g) => `
      <div class="group">
        <h3 class="minor">${esc(g.title)} <span>${esc(g.note)}</span></h3>
        <ul class="rows">${g.items
          .map(
            (p) => `
          <li class="row" id="p-${slug(p.name)}" data-project="${esc(p.name)}">
            <div class="row-main">
              <h4>${esc(p.name)}</h4>
              <p>${esc(p.what)}</p>
              <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
            </div>
            ${ext(p.repo, `Code<span class="vh"> for ${esc(p.name)}</span>`)}
          </li>`,
          )
          .join('')}
        </ul>
      </div>`,
    )
    .join('');
  return `
  <section class="ch" id="work" data-ch="2" aria-labelledby="work-h">
    <div class="panel">
      <h2 id="work-h">Projects</h2>
      <p class="sub"><span class="in-room">Every box on the shelf is a public repository. Point at one to pull it out.</span><span class="in-page">Every project here is a public repository.</span></p>
      ${groups}
      ${scene('work')}
    </div>
  </section>`;
}

function gamesChapter() {
  const games = projectGroups.find((g) => g.title === 'Games')!;
  return `
  <section class="ch" id="games" data-ch="3" aria-labelledby="games-h">
    <div class="panel">
      <h2 id="games-h">Games</h2>
      <p class="sub">Three games that run in the browser.<span class="in-room"> The cabinet is showing them.</span></p>
      <ul class="rows">${games.items
        .map(
          (p) => `
        <li class="row" id="p-${slug(p.name)}">
          <div class="row-main">
            <h4>${esc(p.name)}</h4>
            <p>${esc(p.what)}</p>
            <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          </div>
          <div class="row-links">
            <a class="link link-play" href="${p.live}" target="_blank" rel="noopener">${play}Play<span class="vh"> ${esc(p.name)}</span></a>
            ${ext(p.repo, `Code<span class="vh"> for ${esc(p.name)}</span>`)}
          </div>
        </li>`,
        )
        .join('')}
      </ul>
      ${scene('games')}
    </div>
  </section>`;
}

function experienceChapter() {
  return `
  <section class="ch" id="experience" data-ch="4" aria-labelledby="exp-h">
    <div class="panel">
      <h2 id="exp-h">Experience</h2>
      <p class="sub"><span class="in-room">On the board, oldest to newest, strung on one thread.</span><span class="in-page">Newest first.</span></p>
      <ol class="roles">${experience
        .map(
          (r) => `
        <li class="role">
          <p class="when">${esc(r.when)}${r.status ? `<span class="flag flag-${r.status}">${r.status === 'incoming' ? 'Incoming' : 'Current'}</span>` : ''}</p>
          <h3>${esc(r.role)}</h3>
          <p class="org">${esc(r.org)}</p>
          <p class="body">${esc(r.body)}</p>
          ${r.work ? `<ul class="stack">${r.work.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
        </li>`,
        )
        .join('')}
      </ol>
      ${scene('experience')}
    </div>
  </section>`;
}

function aboutChapter() {
  return `
  <section class="ch" id="about" data-ch="5" aria-labelledby="about-h">
    <div class="panel">
      <h2 id="about-h">About</h2>
      <div class="edu">
        <p class="when">2024 – 2028</p>
        <h3>B.Tech, Computer Science and Engineering</h3>
        <p class="org">National Institute of Technology, Tiruchirappalli · third year</p>
      </div>
      <p class="body">Currently exploring ${interests.map((i) => i.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase())).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>
      <h3 class="minor">Toolkit</h3>
      <dl class="toolkit">${toolkit
        .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><ul class="stack">${v.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></dd></div>`)
        .join('')}
      </dl>
      ${scene('about')}
    </div>
  </section>`;
}

function contactChapter() {
  return `
  <section class="ch ch-contact" id="contact" data-ch="6" aria-labelledby="contact-h">
    <div class="panel">
      <h2 id="contact-h">Contact</h2>
      <p class="sub">Open to conversations about systems, internships and good engineering problems.</p>
      <a class="email" href="mailto:${person.email}">${person.email}</a>
      <div class="actions">
        <button class="btn btn-solid" type="button" data-copy="${person.email}">${copyIco}<span data-copy-label>Copy email</span></button>
        ${ext(person.linkedin, 'LinkedIn', 'btn')}
        ${ext(person.github, 'GitHub', 'btn')}
      </div>
      ${scene('contact')}
    </div>
    <footer class="foot">
      <p>© 2026 S Vishwa</p>
      <p>Built with Three.js. Furniture models and textures from <a href="https://polyhaven.com" target="_blank" rel="noopener">Poly Haven</a> (CC0). <a href="https://github.com/Vishwa173/Vishwa173.github.io" target="_blank" rel="noopener">Source</a></p>
    </footer>
  </section>`;
}

const SCENES: Record<string, string> = {
  top:
    'A dark workroom at night. A hanging lamp lights a desk with a monitor, a desk lamp and a keyboard; framed posters hang above it. A cork board covers the left wall, a window looks out over a city, and on the right stand a steel shelf of labelled archive boxes and an arcade cabinet trimmed in red.',
  atlas:
    'Close on the monitor. The editor shows wal.go from Atlas, the function that appends a record to the write-ahead log, and the terminal beside it prints the repository’s real git log.',
  work:
    'The steel shelf. Each cardboard archive box is labelled with a project and its stack; pointing at one slides it out. Books on the top shelf are labelled with programming languages.',
  games:
    'The arcade cabinet, its screen cycling through Cyberscape, Titan’s Circuit and Tic-Tac-Toe Bot. Beside it, two framed prints redraw Cyberscape and Titan’s Circuit in coloured characters that scatter around the cursor.',
  experience:
    'The cork board. Index cards for NIT Trichy, Festember, Archimedis Digital, Delta Force and Microsoft are pinned oldest to newest and joined by a red thread. Beside them: a handwritten checklist of Atlas milestones, a printed git log and three sticky notes.',
  about:
    'The window, about thirty floors up: a city at night with lit office windows, towers with blinking red warning lights, a moon and slow clouds.',
  contact:
    'Back at the desk under the lamp, the monitor still glowing beside a mug and a small tensegrity sculpture.',
};

/** A short written description of what the camera shows in this chapter. */
const scene = (id: string) =>
  `<details class="scene"><summary>Describe this scene</summary><p>${esc(SCENES[id])}</p></details>`;

export function renderPage() {
  return `
<a class="skip" href="#main">Skip to content</a>
<div class="loader" data-loader role="status" aria-live="polite">
  <p class="loader-name">S Vishwa</p>
  <div class="loader-bar" aria-hidden="true"><span data-bar></span></div>
  <p class="loader-note"><span data-count>0</span>% · turning on the lights</p>
</div>
<canvas class="room" data-room role="img" aria-label="${esc(SCENES.top)}"></canvas>
<div class="shade" aria-hidden="true"></div>
<header class="pill">
  <a class="pill-mark" href="#top" aria-label="S Vishwa, back to top">${mark}</a>
  <nav aria-label="Sections">
    <a href="#atlas">Atlas</a><a href="#work">Projects</a><a href="#games">Games</a><a href="#experience">Experience</a><a href="#about">About</a>
  </nav>
  <button class="pill-quick" type="button" data-quick aria-pressed="false">Quick view</button>
  <button class="pill-sound" type="button" data-sound aria-pressed="false" aria-label="Play music"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
  <a class="pill-cta" href="#contact">Contact</a>
</header>
<div class="tag" data-tag aria-hidden="true"><span data-tag-text></span>${arrow}</div>
<main id="main">
  ${hero()}
  ${atlasChapter()}
  ${workChapter()}
  ${gamesChapter()}
  ${experienceChapter()}
  ${aboutChapter()}
  ${contactChapter()}
</main>`;
}
