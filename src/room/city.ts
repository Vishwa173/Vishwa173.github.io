// The city outside the window, built at true scale: the room is about thirty floors up.
// Towers are instanced boxes whose windows are drawn by a shader; streets, beacons and
// the sky (stars, moon, clouds lit from below by the city) are procedural too.
import * as THREE from 'three';

const GROUND = -95;
const WINDOW = new THREE.Vector3(0.62, 1.68, -2.5);

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOISE = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.02 + 3.1; a *= 0.5; } return v; }
`;

// haze colours shared by towers, streets and the sky's horizon, so everything melts together
const HAZE = /* glsl */ `
  const vec3 HAZE_LOW = vec3(0.045, 0.024, 0.03);
  const vec3 HAZE_HIGH = vec3(0.01, 0.01, 0.02);
  vec3 haze(vec3 col, vec3 wp){
    float d = length(wp - cameraPosition);
    float k = (1.0 - exp(-d * 0.0032)) * 0.92;
    return mix(col, mix(HAZE_LOW, HAZE_HIGH, smoothstep(-95.0, 60.0, wp.y)), k);
  }
`;

const towerVert = /* glsl */ `
  attribute float aSeed;
  attribute float aStyle;
  varying vec2 vFace;
  varying float vSide;
  varying float vTop;
  varying float vH;
  varying vec3 vWorld;
  varying float vSeed;
  varying float vStyle;
  void main(){
    vec3 s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vec3 lp = position * s;
    bool sideX = abs(normal.x) > 0.5;
    vFace = sideX ? vec2(lp.z, lp.y) : vec2(lp.x, lp.y);
    vSide = sideX ? 1.0 : 0.0;
    vTop = step(0.5, normal.y);
    vH = position.y;
    vSeed = aSeed;
    vStyle = aStyle;
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;

const towerFrag = /* glsl */ `
  uniform float uTime;
  varying vec2 vFace;
  varying float vSide;
  varying float vTop;
  varying float vH;
  varying vec3 vWorld;
  varying float vSeed;
  varying float vStyle;
  ${NOISE}
  ${HAZE}
  void main(){
    vec3 wall = vec3(0.010, 0.011, 0.016) * (vSide > 0.5 ? 0.75 : 1.0);
    vec3 col = wall;
    if (vTop < 0.5 && vStyle < 2.5) {
      vec2 bay = vStyle < 0.5 ? vec2(3.2, 3.6) : (vStyle < 1.5 ? vec2(1.7, 3.6) : vec2(5.0, 4.0));
      vec2 g = vFace / bay + vec2(vSeed * 17.0, 0.0);
      vec2 cell = floor(g);
      vec2 f = fract(g);
      vec2 fw = fwidth(g);
      float wx = vStyle > 1.5 ? 1.0 : smoothstep(0.12, 0.12 + fw.x * 1.5, f.x) * smoothstep(0.88, 0.88 - fw.x * 1.5, f.x);
      float wy = smoothstep(0.24, 0.24 + fw.y * 1.5, f.y) * smoothstep(0.84, 0.84 - fw.y * 1.5, f.y);
      float win = wx * wy;
      if (vStyle > 1.5) cell.x = floor(cell.x / 3.0);
      float floorLit = hash(vec2(cell.y, vSeed * 91.0 + vSide * 7.0));
      float r = hash(cell + vec2(vSeed * 37.0, vSide * 13.0));
      float p = 0.13 + 0.45 * step(0.88, floorLit);
      float lit = step(r, p);
      // now and then someone switches a light on or off
      lit = abs(lit - step(0.993, hash(cell + floor(uTime * 0.07 + r * 40.0))));
      float k = hash(cell * 1.31 + vSeed);
      vec3 lc = k < 0.55 ? vec3(1.0, 0.68, 0.38) : (k < 0.82 ? vec3(0.95, 0.9, 0.8) : vec3(0.58, 0.76, 1.0));
      lc *= 0.45 + 0.75 * hash(cell + 3.1);
      vec3 glass = vec3(0.016, 0.019, 0.03) + vec3(0.03, 0.02, 0.025) * (1.0 - vH);
      vec3 near = mix(wall, glass, win) + lc * lit * win * 0.75;
      // far away, windows are smaller than a pixel: use their average instead of shimmering
      vec3 avg = mix(wall, glass, 0.45) + vec3(1.0, 0.8, 0.6) * p * 0.45 * 0.75 * 0.6;
      col = mix(near, avg, smoothstep(0.35, 0.9, max(fw.x, fw.y)));
    }
    // street glow climbs the lower floors
    col += vec3(0.04, 0.02, 0.01) * exp(-(vWorld.y + 95.0) * 0.06);
    gl_FragColor = vec4(haze(col, vWorld), 1.0);
  }`;

const streetVert = /* glsl */ `
  varying vec3 vWorld;
  void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

const streetFrag = /* glsl */ `
  uniform float uTime;
  uniform float uPitch;
  varying vec3 vWorld;
  ${NOISE}
  ${HAZE}
  // distance to the centre line of the nearest road, and which road it is
  vec2 road(float v){ float c = v / uPitch - 0.5; float i = floor(c + 0.5); return vec2(abs(c - i) * uPitch, i); }
  void main(){
    vec2 p = vWorld.xz;
    vec2 rx = road(p.x);
    vec2 rz = road(p.y);
    float onX = smoothstep(7.0, 5.5, rz.x);
    float onZ = smoothstep(7.0, 5.5, rx.x);
    vec3 col = vec3(0.012, 0.01, 0.01);
    col += vec3(0.05, 0.028, 0.014) * max(onX, onZ);
    // sodium lamps along both kinds of street
    float lampX = smoothstep(2.6, 0.0, length(vec2(mod(p.x, 24.0) - 12.0, rz.x - 6.0)));
    float lampZ = smoothstep(2.6, 0.0, length(vec2(mod(p.y, 24.0) - 12.0, rx.x - 6.0)));
    col += vec3(1.0, 0.55, 0.2) * (lampX + lampZ) * 0.9;
    // traffic: white heading one way, red the other
    float t = uTime;
    float laneA = smoothstep(1.2, 0.3, abs(rz.x - 2.0));
    float carsA = smoothstep(0.985, 1.0, fract(p.x / 31.0 + t * 0.09 + hash(vec2(rz.y, 1.0))));
    float carsB = smoothstep(0.985, 1.0, fract(-p.x / 27.0 + t * 0.08 + hash(vec2(rz.y, 2.0))));
    float side = step(0.0, mod(p.y, uPitch) - uPitch * 0.5);
    col += vec3(1.0, 0.95, 0.85) * carsA * laneA * side * 2.0;
    col += vec3(1.0, 0.12, 0.06) * carsB * laneA * (1.0 - side) * 1.6;
    float zc = smoothstep(0.985, 1.0, fract(p.y / 29.0 - t * 0.07 + hash(vec2(rx.y, 3.0))));
    col += vec3(1.0, 0.9, 0.8) * zc * smoothstep(1.2, 0.3, abs(rx.x - 2.0)) * 1.6;
    gl_FragColor = vec4(haze(col, vWorld), 1.0);
  }`;

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = wp.xyz - vec3(0.4, 1.5, 0.0); gl_Position = projectionMatrix * viewMatrix * wp; }`;

const skyFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uMoon;
  varying vec3 vDir;
  ${NOISE}
  void main(){
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col = mix(vec3(0.022, 0.014, 0.022), vec3(0.002, 0.004, 0.012), smoothstep(-0.05, 0.45, h));
    col += vec3(0.03, 0.014, 0.012) * exp(-max(h, 0.0) * 14.0);
    // stars
    vec2 sp = vec2(atan(d.x, -d.z), asin(clamp(h, -1.0, 1.0))) * 57.3 * 1.1;
    vec2 c = floor(sp);
    vec2 f = fract(sp) - 0.5 - (vec2(hash(c + 1.7), hash(c + 2.3)) - 0.5) * 0.6;
    float star = step(0.975, hash(c)) * smoothstep(0.11, 0.0, length(f)) * smoothstep(0.05, 0.3, h);
    star *= 0.55 + 0.45 * sin(uTime * (1.0 + hash(c + 5.0) * 2.0) + hash(c) * 60.0);
    // moon, with a little surface and a soft halo
    float m = dot(d, uMoon);
    vec3 moonCol = vec3(0.0);
    float disc = smoothstep(0.99982, 0.99988, m);
    if (disc > 0.0) {
      vec3 t1 = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0)));
      vec3 t2 = cross(t1, uMoon);
      vec2 mp = vec2(dot(d, t1), dot(d, t2)) * 1200.0;
      moonCol = vec3(1.0, 0.95, 0.86) * (0.75 + 0.35 * fbm(mp)) * disc * 1.15;
    }
    float halo = exp(-(1.0 - m) * 260.0) * 0.16 + exp(-(1.0 - m) * 30.0) * 0.03;
    // clouds, lit from below by the city and brighter around the moon
    float cl = 0.0;
    if (h > 0.0) {
      vec2 cp = d.xz / (h + 0.06) * 0.55 + vec2(uTime * 0.006, uTime * 0.002);
      cl = smoothstep(0.5, 0.9, fbm(cp)) * smoothstep(0.0, 0.1, h) * 0.85;
    }
    vec3 cloud = mix(vec3(0.045, 0.026, 0.022), vec3(0.014, 0.014, 0.024), smoothstep(0.0, 0.4, h)) + vec3(0.25, 0.24, 0.28) * exp(-(1.0 - m) * 40.0);
    col += vec3(0.9, 0.92, 1.0) * star * 0.9 + moonCol * (1.0 - cl * 0.8) + vec3(0.5, 0.5, 0.6) * halo;
    col = mix(col, cloud, cl);
    gl_FragColor = vec4(col, 1.0);
  }`;

const beaconVert = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  varying float vOn;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vOn = smoothstep(0.0, 0.08, fract(uTime * 0.5 + aPhase)) * smoothstep(0.45, 0.3, fract(uTime * 0.5 + aPhase));
    gl_PointSize = clamp(900.0 / -mv.z, 2.0, 7.0);
    gl_Position = projectionMatrix * mv;
  }`;
const beaconFrag = /* glsl */ `
  varying float vOn;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(1.0, 0.1, 0.05) * smoothstep(0.5, 0.0, d) * (0.15 + vOn * 2.4), 1.0);
  }`;

export function makeCityscape() {
  const group = new THREE.Group();
  const rnd = rng(1729);
  const time = { value: 0 };

  type Box = { x: number; y: number; z: number; w: number; h: number; d: number; style: number };
  const boxes: Box[] = [];
  const beacons: number[] = [];
  const phases: number[] = [];
  const PITCH = 38;

  for (let gz = -40; gz > -560; gz -= PITCH) {
    for (let gx = -300; gx < 760; gx += PITCH) {
      const x = gx + (rnd() - 0.5) * 6;
      const z = gz + (rnd() - 0.5) * 6;
      const depth = WINDOW.z - z;
      const slope = (x - WINDOW.x) / depth;
      // only build what the window can see, from any of the camera's positions
      if (slope < -0.4 || slope > 1.6 || depth < 60) continue;
      const downtown = Math.exp(-((x - 110) ** 2 + (z + 430) ** 2) / 150 ** 2);
      let h = 12 + rnd() * 38 + downtown * (60 + rnd() * 120);
      if (depth < 120) h *= 0.6;
      const w = 12 + rnd() * 16;
      const d = 12 + rnd() * 16;
      const style = rnd() < 0.2 ? 2 : rnd() < 0.35 ? 1 : 0;
      boxes.push({ x, y: GROUND, z, w, h, d, style });
      // tall towers step back near the top, and the tallest carry a mast
      if (h > 95) {
        const s = 0.62 + rnd() * 0.15;
        const top = h * (0.18 + rnd() * 0.12);
        boxes.push({ x, y: GROUND + h, z, w: w * s, h: top, d: d * s, style });
        h += top;
        if (h > 170 && rnd() < 0.7) {
          const mast = 14 + rnd() * 22;
          boxes.push({ x, y: GROUND + h, z, w: 0.9, h: mast, d: 0.9, style: 3 });
          h += mast;
        }
      }
      if (h > 80) {
        beacons.push(x, GROUND + h + 0.5, z);
        phases.push(rnd());
      }
    }
  }

  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const towerMat = new THREE.ShaderMaterial({ vertexShader: towerVert, fragmentShader: towerFrag, uniforms: { uTime: time } });
  const towers = new THREE.InstancedMesh(geo, towerMat, boxes.length);
  const seeds = new Float32Array(boxes.length);
  const styles = new Float32Array(boxes.length);
  const m = new THREE.Matrix4();
  boxes.forEach((b, i) => {
    m.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y, b.z);
    towers.setMatrixAt(i, m);
    seeds[i] = rnd();
    styles[i] = b.style;
  });
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
  geo.setAttribute('aStyle', new THREE.InstancedBufferAttribute(styles, 1));
  towers.frustumCulled = false;
  // drawn after the room, so the walls reject everything the window does not show
  towers.renderOrder = 9;
  group.add(towers);

  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(2400, 1400),
    new THREE.ShaderMaterial({ vertexShader: streetVert, fragmentShader: streetFrag, uniforms: { uTime: time, uPitch: { value: PITCH } } }),
  );
  street.rotation.x = -Math.PI / 2;
  street.position.set(300, GROUND, -700);
  street.renderOrder = 9;
  group.add(street);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1100, 48, 24),
    new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime: time, uMoon: { value: new THREE.Vector3(0.32, 0.27, -1).normalize() } },
    }),
  );
  sky.renderOrder = 10;
  group.add(sky);

  const bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute('position', new THREE.Float32BufferAttribute(beacons, 3));
  bgeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  const lights = new THREE.Points(
    bgeo,
    new THREE.ShaderMaterial({ vertexShader: beaconVert, fragmentShader: beaconFrag, uniforms: { uTime: time }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  lights.frustumCulled = false;
  lights.renderOrder = 11;
  group.add(lights);

  return { group, time, count: boxes.length };
}
