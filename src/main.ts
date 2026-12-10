import './fonts.css';
import './style.css';
import Lenis from 'lenis';
import type { Room } from './room/index.ts';
import { Stereo } from './room/music.ts';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 860px), (pointer: coarse)').matches;

const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
const sections = [...document.querySelectorAll<HTMLElement>('.ch')];
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.pill nav a')];

// ------------------------------------------------------------ scrolling

const lenis = reduced ? null : new Lenis({ lerp: 0.085, anchors: true, wheelMultiplier: 0.9 });
if (lenis) {
  const raf = (t: number) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}
const scrollTo = (target: string | HTMLElement) => {
  const el = typeof target === 'string' ? $<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
};

/**
 * Scroll position as a continuous chapter index. The camera holds on chapter i
 * while its text is read and travels to i + 1 around the boundary between them.
 */
function chapterAt(): number {
  const vh = innerHeight;
  const probe = scrollY + vh * 0.5;
  for (let i = 0; i < sections.length - 1; i++) {
    const next = sections[i + 1].offsetTop;
    if (probe < next + vh * 0.15) {
      const from = next - vh * 0.55;
      const to = next + vh * 0.15;
      const f = Math.max(0, Math.min(1, (probe - from) / (to - from)));
      return i + f;
    }
  }
  return sections.length - 1;
}

let room: Room | null = null;
let shownChapter = -1;
const seen = new Set<number>();

function onScroll() {
  const t = chapterAt();
  const nearest = Math.round(t);
  if (room) {
    if (reduced) {
      if (nearest !== shownChapter) room.cut(nearest);
    } else room.setChapter(t);
  }
  if (nearest !== shownChapter) {
    shownChapter = nearest;
    root.classList.toggle('reading', nearest > 0);
    const id = sections[nearest].id;
    navLinks.forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  // reveal a chapter's text once the camera has mostly arrived
  const i = Math.floor(t + 0.25);
  if (!seen.has(i) && sections[i]) {
    seen.add(i);
    sections[i].classList.add('seen');
  }
}
if (lenis) lenis.on('scroll', onScroll);
else addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

// ------------------------------------------------------------ the room

const canvas = $<HTMLCanvasElement>('[data-room]')!;
const bar = $<HTMLElement>('[data-bar]')!;
const count = $<HTMLElement>('[data-count]')!;
const tag = $<HTMLElement>('[data-tag]')!;
const tagText = $<HTMLElement>('[data-tag-text]')!;

function setProgress(p: number) {
  bar.style.transform = `scaleX(${p})`;
  count.textContent = String(Math.round(p * 100));
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

// the stereo: an original loop synthesised in the browser, off until asked for
const stereo = new Stereo();
const soundBtn = $<HTMLButtonElement>('[data-sound]')!;
async function toggleSound() {
  const on = room ? await room.toggleStereo() : (stereo.playing ? (stereo.stop(), false) : (await stereo.play(), true));
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.setAttribute('aria-label', on ? 'Stop the music' : 'Play music');
}
soundBtn.addEventListener('click', toggleSound);

async function start() {
  if (!webglAvailable()) throw new Error('no webgl2');
  const { createRoom } = await import('./room/index.ts');
  room = await createRoom({ canvas, mobile, reduced, onProgress: setProgress, stereo });
  setProgress(1);
  onScroll();
  room.setChapter(chapterAt());
  await new Promise((r) => setTimeout(r, reduced ? 0 : 350));
  root.classList.add('loaded');
  const lit = room.lightsOn();
  setTimeout(() => root.classList.add('lit'), reduced ? 0 : 1500);
  await lit;
}

let booting = false;
function boot() {
  if (booting) return;
  booting = true;
  // the page is never held hostage by the loader
  const bail = setTimeout(() => root.classList.add('loaded', 'lit'), 15000);
  start()
    .catch((err) => {
      console.warn('Room unavailable, showing the plain page.', err);
      root.classList.add('no-room', 'loaded', 'lit', 'reading');
    })
    .finally(() => clearTimeout(bail));
}

// ------------------------------------------------------------ quick view
// The same content as a plain, fast page with no 3D. Remembered between visits; opening
// the site with it on (or with ?quick) never downloads the room at all.

const quickBtn = $<HTMLButtonElement>('[data-quick]')!;
const QUICK_KEY = 'quick-view';
const stored = (() => {
  try {
    return localStorage.getItem(QUICK_KEY) === '1';
  } catch {
    return false;
  }
})();
let quick = new URLSearchParams(location.search).has('quick') || stored;

function setQuick(on: boolean) {
  const anchor = sections[Math.round(chapterAt())];
  quick = on;
  try {
    localStorage.setItem(QUICK_KEY, on ? '1' : '0');
  } catch {
    /* private mode: just not remembered */
  }
  root.classList.toggle('quick', on);
  quickBtn.setAttribute('aria-pressed', String(on));
  if (on) {
    room?.setRunning(false);
    room?.clearPointer();
    tag.classList.remove('on');
  } else if (room) {
    room.setRunning(true);
    room.resize();
  } else boot();
  // stay on the same section across the change of layout
  if (lenis) lenis.scrollTo(anchor, { immediate: true, force: true });
  else anchor.scrollIntoView();
  onScroll();
}
quickBtn.addEventListener('click', () => setQuick(!quick));

if (quick) {
  root.classList.add('quick', 'loaded', 'lit');
  quickBtn.setAttribute('aria-pressed', 'true');
} else boot();

// pointer: hover names the object, click opens it
let tx = 0;
let ty = 0;
let tagX = 0;
let tagY = 0;
const overUi = (t: EventTarget | null) => t instanceof Element && !!t.closest('.panel, .hero-copy, .pill, .name, .foot, a, button');
addEventListener('pointermove', (e) => {
  tx = e.clientX;
  ty = e.clientY;
  if (!room || mobile || quick) return;
  if (overUi(e.target)) {
    room.clearPointer();
    tag.classList.remove('on');
    root.classList.remove('has-hover');
    return;
  }
  const label = room.setPointer((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (label) tagText.textContent = label;
  tag.classList.toggle('on', !!label);
  tag.classList.toggle('plain', room.hoveredKind() === 'poster');
  root.classList.toggle('has-hover', !!label);
});
const followTag = () => {
  tagX += (tx - tagX) * 0.22;
  tagY += (ty - tagY) * 0.22;
  tag.style.transform = `translate(${tagX + 18}px, ${tagY + 14}px)`;
  requestAnimationFrame(followTag);
};
followTag();

canvas.addEventListener('click', (e) => {
  if (!room) return;
  room.setPointer((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const p = room.pick();
  if (!p) return;
  if (p.kind === 'lamp') room.toggleLamp();
  else if (p.kind === 'stereo') toggleSound();
  else if (p.kind === 'poster') return;
  else if (p.kind === 'chapter') scrollTo(`#${p.id}`);
  else {
    const row = document.querySelector<HTMLElement>(`[data-project="${CSS.escape(p.name)}"]`);
    if (row) {
      scrollTo(row);
      row.classList.add('active');
      setTimeout(() => row.classList.remove('active'), 2400);
    }
  }
});

// list rows pull their box off the shelf
document.querySelectorAll<HTMLElement>('[data-project]').forEach((row) => {
  row.addEventListener('pointerenter', () => room?.focusProject(row.dataset.project!));
  row.addEventListener('pointerleave', () => room?.focusProject(null));
});

document.addEventListener('visibilitychange', () => room?.setRunning(!document.hidden && !quick));
addEventListener('resize', () => room?.resize());

// ------------------------------------------------------------ copy email

const copyBtn = $<HTMLButtonElement>('[data-copy]');
copyBtn?.addEventListener('click', async () => {
  const label = copyBtn.querySelector('[data-copy-label]')!;
  const email = copyBtn.dataset.copy!;
  try {
    await navigator.clipboard.writeText(email);
    label.textContent = 'Copied';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(document.querySelector('.email')!);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(r);
    label.textContent = 'Selected, press Ctrl+C';
  }
  setTimeout(() => (label.textContent = 'Copy email'), 2200);
});
