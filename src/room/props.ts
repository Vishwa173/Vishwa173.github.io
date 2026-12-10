// Hand-modelled hero props. Units are metres; every object sits with its base at y = 0
// and its front facing +z unless noted.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, marqueeTexture, noiseTexture } from './paint.ts';

const rbox = (w: number, h: number, d: number, r = 0.004, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, r);

export function shadowed<T extends THREE.Object3D>(o: T, cast = true, receive = true): T {
  o.traverse((m) => {
    if ((m as THREE.Mesh).isMesh) {
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
  return o;
}

// ---------------------------------------------------------------- monitor

export function makeMonitor(screenTex: THREE.Texture) {
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, metalness: 0.55, roughness: 0.42 });
  const bezel = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.3, metalness: 0.2 });
  const sw = 0.6;
  const sh = sw * (9 / 16);
  const y0 = 0.205; // screen centre above desk
  const body = new THREE.Mesh(rbox(sw + 0.018, sh + 0.02, 0.018, 0.005), bezel);
  body.position.set(0, y0, 0);
  const back = new THREE.Mesh(rbox(0.34, 0.2, 0.045, 0.012), shell);
  back.position.set(0, y0 - 0.02, -0.03);
  const neck = new THREE.Mesh(rbox(0.05, 0.22, 0.022, 0.006), shell);
  neck.position.set(0, 0.11, -0.05);
  neck.rotation.x = -0.12;
  const base = new THREE.Mesh(rbox(0.25, 0.012, 0.17, 0.005), shell);
  base.position.set(0, 0.006, -0.03);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  screenMat.color.setScalar(1.2);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), screenMat);
  screen.position.set(0, y0, 0.0095);
  g.add(body, back, neck, base, screen);
  // a slight backwards tilt, as on a real stand
  const tilt = new THREE.Group();
  tilt.add(body, back, screen);
  tilt.rotation.x = -0.06;
  g.add(tilt, neck, base);
  shadowed(g);
  screen.castShadow = false;
  return { group: g, screen, screenMat, size: [sw, sh] as const, centerY: y0 };
}

// ---------------------------------------------------------------- keyboard

export function makeKeyboard() {
  const g = new THREE.Group();
  const u = 0.019;
  const rows: number[][] = [
    [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  const keys: { x: number; z: number; w: number; mod: boolean; accent: boolean }[] = [];
  rows.forEach((row, r) => {
    let x = 0;
    const z = r * u + (r > 0 ? u * 0.25 : 0);
    row.forEach((w, k) => {
      if (w < 0) {
        x += -w * u;
        return;
      }
      const isMod = w !== 1 || r === 0;
      const accent = (r === 0 && k === 0) || (r === 2 && k === row.length - 1 && false) || (r === 3 && k === row.length - 1);
      keys.push({ x: x + (w * u) / 2, z, w, mod: isMod, accent });
      x += w * u;
    });
  });
  const width = 15 * u;
  const depth = 6 * u + u * 0.25;
  const caseMat = new THREE.MeshStandardMaterial({ color: 0x232427, metalness: 0.7, roughness: 0.38 });
  const kcase = new THREE.Mesh(rbox(width + 0.022, 0.022, depth + 0.02, 0.006), caseMat);
  kcase.position.y = 0.011;
  g.add(kcase);
  const capGeo = rbox(u * 0.86, 0.011, u * 0.86, 0.0028, 2);
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.0 });
  const caps = new THREE.InstancedMesh(capGeo, capMat, keys.length);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  keys.forEach((k, i) => {
    m.makeScale(1 + (k.w - 1) * 1.16, 1, 1);
    m.setPosition(k.x - width / 2, 0.026, k.z - depth / 2 + u / 2);
    caps.setMatrixAt(i, m);
    caps.setColorAt(i, col.set(k.accent ? 0xff5a36 : k.mod ? 0x8a857c : 0x2c2d30));
  });
  g.add(caps);
  // gentle typing slope
  g.rotation.x = 0.05;
  shadowed(g);
  return g;
}

export function makeMouse() {
  const geo = new THREE.SphereGeometry(1, 32, 20);
  geo.scale(0.031, 0.017, 0.056);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.35, metalness: 0.2 }));
  m.position.y = 0.006;
  return shadowed(m);
}

export function makeDeskMat(w: number, d: number) {
  const t = noiseTexture(5);
  t.repeat.set(6, 3);
  const mat = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.95, roughnessMap: t, bumpMap: t, bumpScale: 0.4 });
  const mesh = new THREE.Mesh(rbox(w, 0.004, d, 0.0018, 2), mat);
  mesh.position.y = 0.002;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------------------------------------------- mug + steam

const steamVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const steamFrag = /* glsl */ `
uniform float uTime; uniform float uAmt; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
void main(){
  vec2 p = vUv; float t = uTime*0.35;
  float w = sin(p.y*6.0 - t*3.0)*0.08*p.y;
  float x = p.x + w;
  float col = n(vec2(x*5.0, p.y*3.0 - t*2.0))*0.6 + n(vec2(x*11.0, p.y*7.0 - t*3.5))*0.4;
  float mask = smoothstep(0.5, 0.05, abs(x-0.5)) * smoothstep(0.0, 0.25, p.y) * smoothstep(1.0, 0.45, p.y);
  float a = smoothstep(0.45, 0.9, col) * mask * 0.22 * uAmt;
  gl_FragColor = vec4(vec3(0.92,0.9,0.86), a);
}`;

export function makeMug() {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.037, 0.0),
    new THREE.Vector2(0.041, 0.004),
    new THREE.Vector2(0.043, 0.094),
    new THREE.Vector2(0.039, 0.095),
    new THREE.Vector2(0.037, 0.012),
    new THREE.Vector2(0.0, 0.012),
  ];
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xe9e3d7, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), ceramic);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0065, 12, 32, Math.PI * 1.15), ceramic);
  handle.position.set(0.046, 0.05, 0);
  handle.rotation.z = -Math.PI / 2 - 0.25;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.037, 32), new THREE.MeshStandardMaterial({ color: 0x140a05, roughness: 0.08 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.078;
  g.add(body, handle, coffee);
  shadowed(g);
  const steamMat = new THREE.ShaderMaterial({
    vertexShader: steamVert,
    fragmentShader: steamFrag,
    uniforms: { uTime: { value: 0 }, uAmt: { value: 1 } },
    transparent: true,
    depthWrite: false,
  });
  const steamGeo = new THREE.PlaneGeometry(0.09, 0.24);
  steamGeo.translate(0, 0.12, 0);
  for (let i = 0; i < 2; i++) {
    const s = new THREE.Mesh(steamGeo, steamMat);
    s.position.y = 0.09;
    s.rotation.y = i * (Math.PI / 2);
    g.add(s);
  }
  return { group: g, steamMat };
}

// ---------------------------------------------------------------- arcade cabinet

const crtVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const crtFrag = /* glsl */ `
uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uTime; uniform float uPower; uniform float uGlitch;
varying vec2 vUv;
vec2 barrel(vec2 uv){ vec2 c = uv*2.0-1.0; c *= 1.0 + 0.07*dot(c,c); return c*0.5+0.5; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv = barrel(vUv);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0,0.0,0.0,1.0); return; }
  float g = uGlitch;
  uv.x += g * 0.03 * sin(uv.y * 90.0 + uTime * 50.0);
  vec2 o = vec2(0.0016 + g*0.01, 0.0);
  vec3 a = vec3(texture2D(uA, uv + o).r, texture2D(uA, uv).g, texture2D(uA, uv - o).b);
  vec3 b = vec3(texture2D(uB, uv + o).r, texture2D(uB, uv).g, texture2D(uB, uv - o).b);
  vec3 col = mix(a, b, uMix);
  float scan = 0.78 + 0.22 * sin(uv.y * 520.0 * 3.14159);
  float mask = 0.88 + 0.12 * sin(gl_FragCoord.x * 2.2);
  vec2 v = vUv * 2.0 - 1.0;
  float vig = smoothstep(1.5, 0.35, length(v * vec2(0.85, 1.0)));
  float roll = 0.96 + 0.04 * sin(uv.y * 6.0 - uTime * 2.0);
  col *= scan * mask * vig * roll;
  col += g * 0.35 * vec3(hash(uv * uTime));
  gl_FragColor = vec4(col * uPower * 1.9, 1.0);
  #include <colorspace_fragment>
}`;

export function makeArcade(games: THREE.Texture[]) {
  const g = new THREE.Group();
  const W = 0.66;
  const T = 0.03;
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, roughness: 0.38, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.18 });
  const inner = new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: 0.7 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x5a0d06, emissive: 0xff3a1a, emissiveIntensity: 0.6, roughness: 0.4 });
  // side profile: x = depth from back (front is +), y = height
  const P: [number, number][] = [
    [0, 0],
    [0.74, 0],
    [0.74, 0.84],
    [0.86, 0.92],
    [0.86, 0.975],
    [0.64, 1.055],
    [0.54, 1.55],
    [0.74, 1.6],
    [0.74, 1.85],
    [0.05, 1.92],
    [0, 1.92],
  ];
  const shape = new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y)));
  const sideGeo = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(sideGeo, paint);
    side.rotation.y = -Math.PI / 2;
    side.position.x = s * (W / 2) + (s < 0 ? 0 : T);
    g.add(side);
    // T-molding along every exposed edge
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1];
      const [x1, y1] = P[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(T + 0.012, 0.012, len), trim);
      edge.position.set(s * (W / 2) + (s < 0 ? -T / 2 : T / 2), (y0 + y1) / 2, (x0 + x1) / 2);
      edge.rotation.x = -Math.atan2(y1 - y0, x1 - x0);
      g.add(edge);
    }
  }
  const panel = (w: number, h: number, d: number, mat: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const IW = W - 0.002;
  // front kick panel with coin door
  const kick = panel(IW, 0.84, 0.02, paint);
  kick.position.set(0, 0.42, 0.73);
  const door = panel(0.22, 0.3, 0.012, new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.8, roughness: 0.35 }));
  door.position.set(0, 0.46, 0.746);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0x3a0e00, emissive: 0xff6a1f, emissiveIntensity: 2.4 });
  for (const x of [-0.05, 0.05]) {
    const slot = panel(0.035, 0.05, 0.006, coinMat);
    slot.position.set(x, 0.52, 0.754);
    g.add(slot);
  }
  // control panel, sloping down toward the player
  const cpLen = Math.hypot(0.22, 0.08);
  const cp = new THREE.Group();
  cp.position.set(0, (0.975 + 1.055) / 2, (0.86 + 0.64) / 2);
  cp.rotation.x = Math.atan2(0.08, 0.22);
  const cpTop = panel(IW, 0.02, cpLen, new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5 }));
  cp.add(cpTop);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.9, roughness: 0.25 }));
  stick.position.set(-0.16, 0.04, 0.0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.018, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xd8321a, roughness: 0.2, clearcoat: 1 }));
  ball.position.set(-0.16, 0.075, 0);
  cp.add(stick, ball);
  const btnCols = [0xff5a36, 0xffc24a, 0x46b3ff, 0xff5a36, 0xffc24a, 0x46b3ff];
  btnCols.forEach((c, i) => {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.012, 24),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.3 }),
    );
    b.position.set(0.02 + (i % 3) * 0.045, 0.014, (i < 3 ? -0.03 : 0.02) + (i % 3) * -0.006);
    cp.add(b);
  });
  g.add(cp);
  const lip = panel(IW, 0.055, 0.02, paint);
  lip.position.set(0, 0.948, 0.858);
  const under = panel(IW, Math.hypot(0.12, 0.08), 0.02, paint);
  under.position.set(0, 0.88, 0.8);
  under.rotation.x = Math.atan2(0.12, 0.08);
  // screen surround and CRT
  const sLen = Math.hypot(0.1, 0.495);
  const scr = new THREE.Group();
  scr.position.set(0, (1.055 + 1.55) / 2, (0.64 + 0.54) / 2);
  scr.rotation.x = -Math.atan2(0.1, 0.495);
  const bezel = panel(IW, sLen, 0.02, new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.15, clearcoat: 1 }));
  scr.add(bezel);
  const crtGeo = new THREE.PlaneGeometry(0.46, 0.345, 24, 18);
  const pos = crtGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / 0.23;
    const y = pos.getY(i) / 0.1725;
    pos.setZ(i, 0.018 * (1 - 0.5 * (x * x + y * y)));
  }
  crtGeo.computeVertexNormals();
  const crtMat = new THREE.ShaderMaterial({
    vertexShader: crtVert,
    fragmentShader: crtFrag,
    uniforms: {
      uA: { value: games[0] },
      uB: { value: games[1] ?? games[0] },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPower: { value: 0 },
      uGlitch: { value: 0 },
    },
  });
  const crt = new THREE.Mesh(crtGeo, crtMat);
  crt.position.z = 0.011;
  scr.add(crt);
  g.add(scr);
  // marquee
  const mq = new THREE.Mesh(new THREE.PlaneGeometry(IW - 0.02, 0.22), new THREE.MeshBasicMaterial({ map: marqueeTexture() }));
  (mq.material as THREE.MeshBasicMaterial).color.setScalar(0);
  mq.position.set(0, 1.725, 0.742);
  const mqUnder = panel(IW, Math.hypot(0.2, 0.05), 0.02, inner);
  mqUnder.position.set(0, 1.575, 0.64);
  mqUnder.rotation.x = Math.PI / 2 - Math.atan2(0.05, 0.2);
  const top = panel(IW, 0.02, Math.hypot(0.69, 0.07), paint);
  top.position.set(0, 1.885, 0.395);
  top.rotation.x = Math.atan2(0.07, 0.69);
  const back = panel(IW, 1.92, 0.02, inner);
  back.position.set(0, 0.96, 0.01);
  g.add(kick, door, lip, under, mq, mqUnder, top, back);
  shadowed(g);
  crt.castShadow = false;
  mq.castShadow = false;
  return { group: g, crtMat, crt, marquee: mq };
}

// ---------------------------------------------------------------- pinboard

function woodTexture() {
  return canvasTexture(512, 64, (c) => {
    c.fillStyle = '#7a5532';
    c.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = `rgba(${40 + Math.random() * 30}, ${24 + Math.random() * 20}, 10, ${0.15 + Math.random() * 0.25})`;
      c.lineWidth = 0.5 + Math.random() * 1.5;
      const y = Math.random() * 64;
      c.beginPath();
      c.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 2);
      c.stroke();
    }
  });
}

export function makePinboard(w: number, h: number, cork: THREE.Texture) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.48, map: woodTexture(), bumpMap: woodTexture(), bumpScale: 0.6 });
  const corkMat = new THREE.MeshStandardMaterial({ map: cork, roughness: 0.95, bumpMap: cork, bumpScale: 2.2 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), corkMat);
  board.position.z = 0.006;
  g.add(board);
  const fw = 0.035;
  for (const [x, y, bw, bh] of [
    [0, h / 2, w + fw * 2, fw],
    [0, -h / 2, w + fw * 2, fw],
    [-w / 2, 0, fw, h],
    [w / 2, 0, fw, h],
  ]) {
    const f = new THREE.Mesh(rbox(bw, bh, 0.034, 0.008), frameMat);
    f.position.set(x, y, 0.017);
    g.add(f);
  }
  // a pen ledge along the bottom, with a marker resting on it
  const ledge = new THREE.Mesh(rbox(w * 0.5, 0.018, 0.05, 0.004), frameMat);
  ledge.position.set(w * 0.18, -h / 2 - fw / 2 - 0.004, 0.04);
  const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 16), new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.4 }));
  marker.rotation.z = Math.PI / 2;
  marker.position.set(w * 0.12, -h / 2 - fw / 2 + 0.014, 0.045);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.035, 16), new THREE.MeshStandardMaterial({ color: 0xc4321b, roughness: 0.4 }));
  cap.rotation.z = Math.PI / 2;
  cap.position.set(w * 0.12 + 0.075, -h / 2 - fw / 2 + 0.014, 0.045);
  g.add(ledge, marker, cap);
  return shadowed(g);
}

export function makePin(color = 0xd8321a) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1 }));
  head.position.z = 0.012;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.014, 6), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: 1, roughness: 0.3 }));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.004;
  g.add(head, shaft);
  return shadowed(g);
}

/** Red thread strung through points with a little sag between them. */
export function makeThread(points: THREE.Vector3[]) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(Math.PI * t) * 0.025;
      pts.push(p);
    }
  }
  pts.push(points[points.length - 1].clone());
  const curve = new THREE.CatmullRomCurve3(pts);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 160, 0.0011, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xc4200e, roughness: 0.6, emissive: 0x3a0500 }),
  );
  mesh.castShadow = true;
  return mesh;
}

// ---------------------------------------------------------------- shelf contents

export function kraftTexture(seed: number) {
  return canvasTexture(256, 256, (c) => {
    c.fillStyle = '#a4794b';
    c.fillRect(0, 0, 256, 256);
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(80,52,25,0.35)' : 'rgba(205,170,120,0.35)';
      c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 6);
    }
  });
}

export function makeArchiveBox(w: number, h: number, d: number, label: THREE.Texture, kraft: THREE.Texture) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: kraft, roughness: 0.88 });
  const box = new THREE.Mesh(rbox(w, h, d, 0.006, 2), mat);
  box.position.y = h / 2;
  // hand hole
  const hole = new THREE.Mesh(rbox(w * 0.32, 0.026, 0.004, 0.012, 3), new THREE.MeshStandardMaterial({ color: 0x120c07, roughness: 1 }));
  hole.position.set(0, h * 0.82, d / 2 + 0.0005);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, w * 0.84 * (300 / 640)), new THREE.MeshStandardMaterial({ map: label, roughness: 0.75 }));
  lbl.position.set(0, h * 0.42, d / 2 + 0.0012);
  g.add(box, hole, lbl);
  return shadowed(g);
}

export function makeBook(w: number, h: number, d: number, spine: THREE.Texture, cover: number) {
  const coverMat = new THREE.MeshStandardMaterial({ color: cover, roughness: 0.7 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.9 });
  const spineMat = new THREE.MeshStandardMaterial({ map: spine, roughness: 0.65 });
  // +x, -x, +y, -y, +z (spine, facing out), -z
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [coverMat, coverMat, pages, pages, spineMat, pages]);
  mesh.position.y = h / 2;
  return shadowed(mesh);
}

// ---------------------------------------------------------------- tensegrity desk sculpture

export function makeTensegrity() {
  const g = new THREE.Group();
  const r = 0.042;
  const hgt = 0.15;
  const tw = (5 * Math.PI) / 6;
  const base: THREE.Vector3[] = [];
  const top: THREE.Vector3[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    base.push(new THREE.Vector3(Math.cos(a) * r, 0.03, Math.sin(a) * r));
    top.push(new THREE.Vector3(Math.cos(a + tw) * r, 0.03 + hgt, Math.sin(a + tw) * r));
  }
  const rod = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.35, metalness: 0.4 });
  const cord = new THREE.MeshStandardMaterial({ color: 0xb81a1a, roughness: 0.5, emissive: 0x2a0000 });
  const link = (a: THREE.Vector3, b: THREE.Vector3, rad: number, mat: THREE.Material) => {
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 10), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.add(m);
  };
  for (let i = 0; i < 3; i++) {
    link(base[i], top[(i + 1) % 3], 0.0032, rod);
    link(base[i], base[(i + 1) % 3], 0.0007, cord);
    link(top[i], top[(i + 1) % 3], 0.0007, cord);
    link(base[i], top[i], 0.0007, cord);
  }
  const plinth = new THREE.Mesh(rbox(0.12, 0.024, 0.12, 0.004), new THREE.MeshStandardMaterial({ color: 0x3a2516, roughness: 0.55 }));
  plinth.position.y = 0.012;
  g.add(plinth);
  return shadowed(g);
}

// ---------------------------------------------------------------- window + night city

export function makeWindowFrame(w: number, h: number) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x121314, metalness: 0.6, roughness: 0.45 });
  const t = 0.045;
  const d = 0.12;
  const bar = (bw: number, bh: number, x: number, y: number, depth = d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, depth), steel);
    m.position.set(x, y, 0);
    g.add(m);
  };
  bar(w + t, t, 0, h / 2);
  bar(w + t, t, 0, -h / 2);
  bar(t, h + t, -w / 2, 0);
  bar(t, h + t, w / 2, 0);
  // mullions: three panes across, two down
  bar(0.02, h, -w / 6, 0, 0.04);
  bar(0.02, h, w / 6, 0, 0.04);
  bar(w, 0.02, 0, h * 0.12, 0.04);
  // sill
  const sill = new THREE.Mesh(rbox(w + 0.14, 0.035, 0.2, 0.006), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.7 }));
  sill.position.set(0, -h / 2 - 0.03, 0.06);
  g.add(sill);
  return shadowed(g);
}

// ---------------------------------------------------------------- light beam + dust

const beamFrag = /* glsl */ `
uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
  float along = smoothstep(0.0, 0.15, vY) * smoothstep(1.0, 0.35, vY);
  gl_FragColor = vec4(uColor * f * along * uOpacity, 1.0);
}`;
const beamVert = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  vec4 wp = modelMatrix * vec4(position,1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = cameraPosition - wp.xyz;
  vY = 1.0 - (position.y + 0.5);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

/** An open cone hanging below a lamp; apex at the group origin, pointing down. */
export function makeBeam(radius: number, length: number, color: number) {
  const geo = new THREE.CylinderGeometry(0.06, radius, length, 48, 1, true);
  geo.translate(0, -length / 2, 0);
  // remap for the shader: y from 0 at apex to -length
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i));
  const mat = new THREE.ShaderMaterial({
    vertexShader: beamVert.replace('vY = 1.0 - (position.y + 0.5);', `vY = -position.y / ${length.toFixed(3)};`),
    fragmentShader: beamFrag,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return { mesh: new THREE.Mesh(geo, mat), mat };
}

const dustVert = /* glsl */ `
uniform float uTime; uniform float uSize; uniform vec3 uApex; uniform float uSpread;
attribute float aSeed;
varying float vA;
void main(){
  vec3 p = position;
  p.y += mod(uTime*0.012*(0.4+aSeed) + aSeed*3.0, 1.6) - 0.8;
  p.x += sin(uTime*0.25 + aSeed*20.0)*0.05;
  p.z += cos(uTime*0.21 + aSeed*13.0)*0.05;
  vec4 mv = modelViewMatrix * vec4(p,1.0);
  // brightest inside the cone under the lamp
  vec3 wp = (modelMatrix * vec4(p,1.0)).xyz;
  float dy = max(uApex.y - wp.y, 0.001);
  float r = length(wp.xz - uApex.xz) / (dy * uSpread);
  vA = smoothstep(1.0, 0.2, r) * (0.4 + 0.6*fract(aSeed*7.0));
  gl_PointSize = uSize * (0.5 + aSeed) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const dustFrag = /* glsl */ `
uniform float uOpacity; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = smoothstep(0.5, 0.0, length(c));
  gl_FragColor = vec4(vec3(1.0,0.86,0.66) * d * vA * uOpacity, 1.0);
}`;

export function makeDust(count: number, center: THREE.Vector3, size: THREE.Vector3, apex: THREE.Vector3, spread: number) {
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const s = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    p[i * 3] = center.x + (Math.random() - 0.5) * size.x;
    p[i * 3 + 1] = center.y + (Math.random() - 0.5) * size.y;
    p[i * 3 + 2] = center.z + (Math.random() - 0.5) * size.z;
    s[i] = Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: dustVert,
    fragmentShader: dustFrag,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: 9 },
      uApex: { value: apex },
      uSpread: { value: spread },
      uOpacity: { value: 0 },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { points: pts, mat };
}

// ---------------------------------------------------------------- paper

/** A sheet of paper with a little curl at its lower corners, so it catches light. */
export function makePaper(w: number, h: number, map: THREE.Texture, curl = 0.008, opts: { transparent?: boolean } = {}) {
  const geo = new THREE.PlaneGeometry(w, h, 14, 14);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i) / (w / 2);
    const ny = pos.getY(i) / (h / 2);
    const lift = Math.max(0, -ny - 0.1) ** 2 * (0.5 + 0.5 * Math.abs(nx)) + nx * nx * 0.15;
    pos.setZ(i, lift * curl);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.82, side: THREE.DoubleSide, transparent: !!opts.transparent, alphaTest: opts.transparent ? 0.5 : 0 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** A strip of masking or washi tape. */
export function makeTape(w: number, h: number, color: number) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, transparent: true, opacity: 0.82 }),
  );
  m.castShadow = true;
  return m;
}

/** A poster frame: thin black profile with a white mat, glass-free so it never glares. */
export function makeFrame(w: number, h: number) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x0e0e0f, roughness: 0.45, metalness: 0.3 });
  const t = 0.022;
  for (const [bw, bh, x, y] of [
    [w + t * 2, t, 0, h / 2 + t / 2],
    [w + t * 2, t, 0, -h / 2 - t / 2],
    [t, h, -w / 2 - t / 2, 0],
    [t, h, w / 2 + t / 2, 0],
  ]) {
    const b = new THREE.Mesh(rbox(bw, bh, 0.03, 0.003), mat);
    b.position.set(x, y, 0.015);
    g.add(b);
  }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w + t * 2, h + t * 2), new THREE.MeshStandardMaterial({ color: 0x0b0b0b }));
  back.position.z = 0.001;
  g.add(back);
  return shadowed(g);
}
