// Canvas painters for every printed or glowing surface in the room.
// Everything drawn here is real content from data.ts; nothing is placeholder.
import * as THREE from 'three';
import { atlasLog, walFile, walSnippet } from '../data.ts';

export const MONO = '"Martian Mono", ui-monospace, monospace';
export const SANS = 'Archivo, system-ui, sans-serif';

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Fill with speckled noise; used for cork, cardboard and paper tooth. */
function speckle(c: CanvasRenderingContext2D, w: number, h: number, n: number, colors: string[], size: [number, number], seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[(r() * colors.length) | 0];
    const s = size[0] + r() * (size[1] - size[0]);
    c.globalAlpha = 0.25 + r() * 0.5;
    c.fillRect(r() * w, r() * h, s, s * (0.6 + r() * 0.8));
  }
  c.globalAlpha = 1;
}

function fitText(c: CanvasRenderingContext2D, text: string, maxW: number) {
  if (c.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && c.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

// ---------------------------------------------------------------- monitor

const GO_KW = new Set(['func', 'if', 'return', 'defer', 'nil', 'var', 'const', 'type', 'struct', 'for', 'err', 'package', 'import', 'else', 'break', 'true', 'false']);
const GO_TYPES = new Set(['error', 'bool', 'byte', 'int', 'int64', 'uint32', 'string', 'WAL']);

const ED = {
  bg: '#0e1013',
  gutter: '#4b5058',
  text: '#d7d2c8',
  kw: '#ff8a5b',
  type: '#e8c27a',
  fn: '#8fc7ff',
  com: '#6c727a',
  num: '#c4a7ff',
  line: '#15181d',
};

/**
 * The monitor: wal.go in an editor on the left, a terminal on the right.
 * `reveal` 0..1 types out the git log; `caret` toggles the blinking cursor.
 */
export function paintMonitor(c: CanvasRenderingContext2D, W: number, H: number, reveal: number, caret: boolean, boot: number) {
  c.fillStyle = '#07080a';
  c.fillRect(0, 0, W, H);
  if (boot <= 0) return;
  c.globalAlpha = Math.min(1, boot);

  const top = 56;
  const foot = 44;
  const split = Math.round(W * 0.6);

  // title bar + tabs
  c.fillStyle = '#0a0b0d';
  c.fillRect(0, 0, W, top);
  const tabs = ['wal.go', 'compaction.go', 'db.go'];
  let tx = 0;
  c.font = `500 19px ${MONO}`;
  tabs.forEach((t, i) => {
    const w = c.measureText(t).width + 64;
    c.fillStyle = i === 0 ? ED.bg : '#0a0b0d';
    c.fillRect(tx, 0, w, top);
    if (i === 0) {
      c.fillStyle = '#ff5a36';
      c.fillRect(tx, top - 3, w, 3);
    }
    c.fillStyle = i === 0 ? '#ede6da' : '#6c727a';
    c.fillText(t, tx + 32, 36);
    tx += w;
  });
  c.fillStyle = '#6c727a';
  c.textAlign = 'right';
  c.fillText('atlas', W - 28, 36);
  c.textAlign = 'left';

  // editor
  c.fillStyle = ED.bg;
  c.fillRect(0, top, split, H - top - foot);
  const lines = walSnippet.split('\n');
  const lh = 29.5;
  const fs = 19;
  c.font = `400 ${fs}px ${MONO}`;
  const gutterW = 76;
  const activeLine = 9;
  lines.forEach((raw, i) => {
    const y = top + 30 + i * lh;
    if (y > H - foot - 8) return;
    if (i === activeLine) {
      c.fillStyle = ED.line;
      c.fillRect(0, y - lh * 0.72, split, lh);
    }
    c.fillStyle = i === activeLine ? '#a9a39a' : ED.gutter;
    c.textAlign = 'right';
    c.fillText(String(walFile.firstLine + i), gutterW - 18, y);
    c.textAlign = 'left';
    const line = raw.replace(/\t/g, '    ');
    let x = gutterW + 8;
    const trimmed = line.trimStart();
    if (trimmed.startsWith('//')) {
      c.fillStyle = ED.com;
      c.fillText(line, x, y);
      return;
    }
    // tokenise: words, numbers, punctuation, spaces
    const tokens = line.match(/\s+|[A-Za-z_][A-Za-z0-9_]*|\d+|./g) ?? [];
    tokens.forEach((tok, k) => {
      let col = ED.text;
      if (GO_KW.has(tok)) col = ED.kw;
      else if (GO_TYPES.has(tok)) col = ED.type;
      else if (/^\d+$/.test(tok)) col = ED.num;
      else if (/^[A-Za-z_]/.test(tok) && tokens[k + 1] === '(') col = ED.fn;
      c.fillStyle = col;
      c.fillText(tok, x, y);
      x += c.measureText(tok).width;
    });
    if (i === activeLine && caret) {
      c.fillStyle = '#ede6da';
      c.fillRect(x + 2, y - fs + 2, 3, fs + 4);
    }
  });

  // terminal
  c.fillStyle = '#08090b';
  c.fillRect(split, top, W - split, H - top - foot);
  c.fillStyle = '#1b1e23';
  c.fillRect(split, top, 2, H - top - foot);
  const px = split + 30;
  let y = top + 44;
  const tfs = 17;
  c.font = `400 ${tfs}px ${MONO}`;
  const maxW = W - px - 24;
  const prompt = (cmd: string) => {
    c.fillStyle = '#ff5a36';
    c.fillText('~/atlas', px, y);
    const pw = c.measureText('~/atlas ').width;
    c.fillStyle = '#6c727a';
    c.fillText('$', px + pw, y);
    c.fillStyle = '#ede6da';
    c.fillText(cmd, px + pw + c.measureText('$ ').width, y);
  };
  prompt('git log --oneline');
  y += 36;
  const shown = Math.floor(reveal * atlasLog.length);
  for (let i = 0; i < shown; i++) {
    const [sha, ...msg] = atlasLog[i].split(' ');
    c.fillStyle = '#e8c27a';
    c.fillText(sha, px, y);
    c.fillStyle = '#bdb7ad';
    const sx = px + c.measureText(sha + ' ').width;
    c.fillText(fitText(c, msg.join(' '), maxW - (sx - px)), sx, y);
    y += 30;
  }
  if (shown >= atlasLog.length) {
    y += 14;
    prompt('');
    if (caret) {
      const pw = c.measureText('~/atlas $ ').width;
      c.fillStyle = '#ede6da';
      c.fillRect(px + pw, y - tfs + 2, 10, tfs + 4);
    }
  }

  // status bar
  c.fillStyle = '#0a0b0d';
  c.fillRect(0, H - foot, W, foot);
  c.font = `400 16px ${MONO}`;
  c.fillStyle = '#7a7f87';
  c.fillText(walFile.path, 24, H - 15);
  c.textAlign = 'right';
  c.fillText('Go   UTF-8   LF', W - 24, H - 15);
  c.textAlign = 'left';
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- print

/** Archive box label: project name and stack. */
export function labelTexture(name: string, stack: string[], accent: boolean) {
  return canvasTexture(640, 300, (c) => {
    c.fillStyle = '#e9e3d6';
    c.fillRect(0, 0, 640, 300);
    speckle(c, 640, 300, 900, ['#d6cfbf', '#f4efe5'], [1, 3], name.length);
    c.fillStyle = accent ? '#ff5a36' : '#1a1918';
    c.fillRect(0, 0, 640, 22);
    c.fillStyle = '#141312';
    (c as unknown as { fontStretch: string }).fontStretch = 'expanded';
    const words = name.toUpperCase().split(' ');
    // the largest size at which the name wraps onto at most two lines that fit
    let size = 64;
    let lines: string[] = [];
    for (; size >= 28; size -= 2) {
      c.font = `800 ${size}px ${SANS}`;
      lines = [''];
      for (const w of words) {
        const cur = lines[lines.length - 1];
        const next = (cur + ' ' + w).trim();
        if (c.measureText(next).width <= 584 || !cur) lines[lines.length - 1] = next;
        else lines.push(w);
      }
      if (lines.length <= 2 && lines.every((l) => c.measureText(l).width <= 584)) break;
    }
    const lh = size * 1.04;
    lines.slice(0, 2).forEach((l, i) => c.fillText(fitText(c, l, 590), 28, 46 + size + i * lh));
    (c as unknown as { fontStretch: string }).fontStretch = 'normal';
    c.font = `400 24px ${MONO}`;
    c.fillStyle = '#4c4842';
    c.fillText(fitText(c, stack.join(' · '), 590), 28, 262);
  });
}

/** An index card pinned to the board. */
export function cardTexture(org: string, role: string, when: string, status?: string) {
  return canvasTexture(640, 400, (c) => {
    c.fillStyle = '#f1ece1';
    c.fillRect(0, 0, 640, 400);
    speckle(c, 640, 400, 700, ['#e2dccd', '#faf6ee'], [1, 3], org.length * 7);
    // age: a faint warm edge burn
    const vg = c.createRadialGradient(320, 200, 120, 320, 200, 420);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(120, 90, 50, 0.16)');
    c.fillStyle = vg;
    c.fillRect(0, 0, 640, 400);
    c.strokeStyle = 'rgba(80, 120, 170, 0.28)';
    c.lineWidth = 2;
    for (let y = 160; y < 400; y += 44) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(640, y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(214, 60, 50, 0.55)';
    c.beginPath();
    c.moveTo(0, 118);
    c.lineTo(640, 118);
    c.stroke();
    c.fillStyle = '#151413';
    (c as unknown as { fontStretch: string }).fontStretch = 'expanded';
    let fs = 46;
    c.font = `800 ${fs}px ${SANS}`;
    while (c.measureText(org.toUpperCase()).width > 590 && fs > 26) c.font = `800 ${(fs -= 2)}px ${SANS}`;
    c.fillText(org.toUpperCase(), 30, 100);
    (c as unknown as { fontStretch: string }).fontStretch = 'normal';
    c.font = `500 34px ${SANS}`;
    c.fillStyle = '#2b2925';
    c.fillText(fitText(c, role, 590), 30, 198);
    c.font = `400 24px ${MONO}`;
    c.fillStyle = '#5a554d';
    c.fillText(when, 30, 282);
    if (status) {
      c.save();
      c.translate(470, 330);
      c.rotate(-0.08);
      c.strokeStyle = '#d8401f';
      c.lineWidth = 4;
      c.font = `700 26px ${MONO}`;
      const w = c.measureText(status.toUpperCase()).width + 36;
      c.strokeRect(-w / 2, -26, w, 50);
      c.fillStyle = '#d8401f';
      c.textAlign = 'center';
      c.fillText(status.toUpperCase(), 0, 9);
      c.restore();
    }
  });
}

/** A book spine with a vertical title. */
export function spineTexture(title: string, bg: string, fg: string) {
  return canvasTexture(128, 512, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 128, 512);
    speckle(c, 128, 512, 260, ['rgba(0,0,0,0.5)', 'rgba(255,255,255,0.25)'], [1, 2], title.length * 3);
    c.fillStyle = fg;
    c.fillRect(0, 34, 128, 4);
    c.fillRect(0, 474, 128, 4);
    c.save();
    c.translate(64, 256);
    c.rotate(-Math.PI / 2);
    c.font = `700 40px ${SANS}`;
    (c as unknown as { fontStretch: string }).fontStretch = 'expanded';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(fitText(c, title.toUpperCase(), 380), 0, 2);
    c.restore();
  });
}

export function corkTexture() {
  return canvasTexture(1024, 640, (c) => {
    c.fillStyle = '#9b6e45';
    c.fillRect(0, 0, 1024, 640);
    speckle(c, 1024, 640, 26000, ['#6f4a2a', '#b98a5c', '#c9a06f', '#5a3a20', '#a77a4e'], [1, 4], 7);
  });
}

export function rugTexture() {
  return canvasTexture(1024, 680, (c) => {
    c.fillStyle = '#5c2a20';
    c.fillRect(0, 0, 1024, 680);
    speckle(c, 1024, 680, 30000, ['#4a2018', '#6e3427', '#3a1a14', '#7a3d2c'], [1, 3], 3);
    c.strokeStyle = '#1c1512';
    c.lineWidth = 34;
    c.strokeRect(40, 40, 944, 600);
    c.strokeStyle = '#c9b48f';
    c.lineWidth = 5;
    c.strokeRect(70, 70, 884, 540);
    c.strokeRect(84, 84, 856, 512);
    // a quiet stepped lozenge field
    c.strokeStyle = 'rgba(201, 180, 143, 0.55)';
    c.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const cx = 512;
      const cy = 340;
      const rx = 300 - i * 90;
      const ry = 190 - i * 56;
      c.beginPath();
      c.moveTo(cx - rx, cy);
      c.lineTo(cx, cy - ry);
      c.lineTo(cx + rx, cy);
      c.lineTo(cx, cy + ry);
      c.closePath();
      c.stroke();
    }
  });
}

export function marqueeTexture() {
  return canvasTexture(1024, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#12060c');
    g.addColorStop(1, '#2a0b10');
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 256);
    // horizon stripes
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `rgba(255, ${90 + i * 18}, 54, ${0.12 + i * 0.05})`;
      c.fillRect(0, 168 + i * 14, 1024, 6 + i);
    }
    c.font = `900 120px ${SANS}`;
    (c as unknown as { fontStretch: string }).fontStretch = 'expanded';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = '#ff5a36';
    c.shadowBlur = 28;
    c.fillStyle = '#ffd2b8';
    c.fillText('ARCADE', 512, 116);
    c.shadowBlur = 0;
  });
}

/** Paper grain used as a subtle roughness/bump source for painted wood and felt. */
export function noiseTexture(seed = 11) {
  const t = canvasTexture(
    256,
    256,
    (c) => {
      const img = c.createImageData(256, 256);
      const r = rng(seed);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 110 + r() * 90;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    },
    false,
  );
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- notes on the board

export const HAND = 'Caveat, "Segoe Print", cursive';

/** A square sticky note with a few handwritten lines. */
export function stickyTexture(lines: string[], paper: string) {
  return canvasTexture(400, 400, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 400, 400);
    speckle(c, 400, 400, 700, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.12)'], [1, 3], lines.join('').length);
    // the adhesive strip reads a touch darker
    c.fillStyle = 'rgba(0,0,0,0.05)';
    c.fillRect(0, 0, 400, 70);
    c.fillStyle = '#24211d';
    c.font = `600 54px ${HAND}`;
    lines.forEach((l, i) => c.fillText(l, 30, 128 + i * 64));
  });
}

/** A page torn from a notebook: a handwritten checklist. */
export function checklistTexture(title: string, items: [string, boolean][]) {
  return canvasTexture(512, 660, (c) => {
    c.fillStyle = '#f2eee4';
    c.fillRect(0, 0, 512, 660);
    speckle(c, 512, 660, 900, ['#e3ddd0', '#faf7f0'], [1, 3], 3);
    c.strokeStyle = 'rgba(80, 120, 170, 0.3)';
    c.lineWidth = 2;
    for (let y = 120; y < 660; y += 52) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(512, y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(214, 60, 50, 0.5)';
    c.beginPath();
    c.moveTo(62, 0);
    c.lineTo(62, 660);
    c.stroke();
    // torn top edge
    c.fillStyle = '#000';
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.moveTo(0, 0);
    for (let x = 0; x <= 512; x += 8) c.lineTo(x, 6 + Math.random() * 12);
    c.lineTo(512, 0);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#1f2a44';
    c.font = `600 56px ${HAND}`;
    c.fillText(title, 80, 98);
    c.font = `500 44px ${HAND}`;
    items.forEach(([t, done], i) => {
      const y = 160 + i * 52;
      c.strokeStyle = '#1f2a44';
      c.lineWidth = 3;
      c.strokeRect(82, y - 26, 26, 26);
      if (done) {
        c.strokeStyle = '#c4321b';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(84, y - 14);
        c.lineTo(94, y - 2);
        c.lineTo(114, y - 34);
        c.stroke();
      }
      c.fillStyle = done ? '#1f2a44' : '#5a6175';
      c.fillText(t, 128, y);
    });
  });
}

/** A thermal-printer receipt of the latest commits. */
export function receiptTexture(head: string, lines: string[]) {
  return canvasTexture(320, 960, (c) => {
    c.fillStyle = '#f4f2ec';
    c.fillRect(0, 0, 320, 960);
    speckle(c, 320, 960, 600, ['#e6e3da', '#ffffff'], [1, 2], 9);
    c.fillStyle = '#2a2a2a';
    c.font = `600 20px ${MONO}`;
    c.textAlign = 'center';
    c.fillText(head, 160, 52);
    c.font = `400 15px ${MONO}`;
    c.fillText('- - - - - - - - - - - - - -', 160, 82);
    c.textAlign = 'left';
    let y = 118;
    for (const l of lines) {
      const [sha, ...msg] = l.split(' ');
      c.fillStyle = '#2a2a2a';
      c.font = `600 16px ${MONO}`;
      c.fillText(sha, 22, y);
      c.font = `400 15px ${MONO}`;
      c.fillStyle = '#4a4a4a';
      // wrap the message to the paper width
      let line = '';
      let ly = y + 22;
      for (const w of msg.join(' ').split(' ')) {
        if (c.measureText(line + w).width > 276) {
          c.fillText(line.trim(), 22, ly);
          ly += 20;
          line = '';
        }
        line += w + ' ';
      }
      c.fillText(line.trim(), 22, ly);
      y = ly + 34;
      if (y > 900) break;
    }
    // zigzag tear at the bottom
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.moveTo(0, 960);
    for (let x = 0; x <= 320; x += 16) c.lineTo(x, x % 32 === 0 ? 948 : 960);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = 'source-over';
  });
}

/** A woven weft/warp pattern, used as a bump map so the rug reads as cloth. */
export function weaveTexture() {
  const t = canvasTexture(
    128,
    128,
    (c) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 4)
        for (let x = 0; x < 128; x += 4) {
          const over = ((x + y) / 4) % 2 === 0;
          c.fillStyle = over ? '#b8b8b8' : '#4a4a4a';
          c.fillRect(x, y, over ? 4 : 3, over ? 3 : 4);
        }
    },
    false,
  );
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 28);
  return t;
}
