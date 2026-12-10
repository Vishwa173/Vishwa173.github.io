// The Atlas blueprint poster, drawn only with ASCII.
import { MONO, SANS, canvasTexture } from './paint.ts';

type Stretch = { fontStretch: string };
const stretch = (c: CanvasRenderingContext2D, v: string) => ((c as unknown as Stretch).fontStretch = v);

function posterFrame(c: CanvasRenderingContext2D, W: number, H: number, bg: string) {
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  // paper tooth
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    c.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
  }
}

function caption(c: CanvasRenderingContext2D, W: number, H: number, title: string, lines: string[], ink: string, sub: string) {
  const x = 64;
  stretch(c, 'expanded');
  let size = 104;
  c.font = `800 ${size}px ${SANS}`;
  while (c.measureText(title).width > W - 128 && size > 40) {
    size -= 4;
    c.font = `800 ${size}px ${SANS}`;
  }
  c.fillStyle = ink;
  c.fillText(title, x, H - 64 - lines.length * 34 - 30);
  stretch(c, 'normal');
  c.font = `400 22px ${MONO}`;
  c.fillStyle = sub;
  lines.forEach((l, i) => c.fillText(l, x, H - 64 - (lines.length - 1 - i) * 34));
}

/** Atlas's write path as a blueprint, drawn only with ASCII. */
export function asciiBlueprint() {
  const W = 1024;
  const H = 1448;
  const art = [
    '+--------------+',
    '|    CLIENT    |   Put(key, value, clientID, seq)',
    '+------+-------+',
    '       |',
    '+------v-------+',
    '|  KV SERVICE  |   Get / Put / Delete . dedup table',
    '+------+-------+',
    '       |',
    '+------v-------+',
    '|     RAFT     |   election . replication . commit',
    '+------+-------+',
    '       |',
    '+------v-------+',
    '|  APPLY LOOP  |   committed entries, in log order',
    '+------+-------+',
    '       |',
    '+------v-------+',
    '|  LSM ENGINE  |   WAL . MemTable . SSTables',
    '+--------------+                     . compaction',
  ];
  return canvasTexture(W, H, (c) => {
    posterFrame(c, W, H, '#123063');
    // grid
    c.strokeStyle = 'rgba(190, 215, 255, 0.09)';
    c.lineWidth = 1;
    for (let x = 32; x < W; x += 32) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    for (let y = 32; y < H; y += 32) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    c.font = `400 20px ${MONO}`;
    c.fillStyle = 'rgba(214, 228, 255, 0.7)';
    c.fillText('DWG  ATLAS-001   WRITE PATH', 64, 72);
    c.textAlign = 'right';
    c.fillText('REV 9/14', W - 64, 72);
    c.textAlign = 'left';
    c.font = `500 23px ${MONO}`;
    const lh = 44;
    const y0 = 170;
    art.forEach((line, i) => {
      const built = i >= 16;
      c.fillStyle = built ? '#ffffff' : 'rgba(214, 228, 255, 0.62)';
      c.fillText(line, 64, y0 + i * lh);
    });
    // legend
    const ly = y0 + art.length * lh + 50;
    c.font = `400 20px ${MONO}`;
    c.fillStyle = '#ffffff';
    c.fillText('[#] built      storage engine, crash-tested', 64, ly);
    c.fillStyle = 'rgba(214, 228, 255, 0.62)';
    c.fillText('[ ] next       consensus, service, cluster', 64, ly + 34);
    caption(c, W, H, 'ATLAS', ['a replicated key-value store in Go', 'github.com/Vishwa173/Atlas'], '#ffffff', 'rgba(214, 228, 255, 0.72)');
  });
}

