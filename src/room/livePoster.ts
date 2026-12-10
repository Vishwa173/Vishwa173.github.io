// Live posters: a shader paints each print into its own texture, so the paper is lit by
// the room like any other surface. Hovering stirs the image; a click sends a ripple.
//   mode 0  a domain-warped fluid, drawn in characters
//   mode 1  ink marbling that turns into characters under the cursor
//   mode 2  a screenshot rebuilt from characters; they scramble around the cursor
import * as THREE from 'three';
import { MONO, SANS, canvasTexture } from './paint.ts';
import { makeFrame } from './props.ts';

const GLYPHS = ' .,:;-~=+*xo%#&@';
const CELL_ASPECT = 0.62; // glyph cell width / height
let atlas: THREE.Texture | null = null;

function glyphAtlas() {
  if (atlas) return atlas;
  const cw = 40;
  const ch = 64;
  atlas = canvasTexture(
    cw * GLYPHS.length,
    ch,
    (c) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, cw * GLYPHS.length, ch);
      c.fillStyle = '#fff';
      c.font = `500 50px ${MONO}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      [...GLYPHS].forEach((g, i) => c.fillText(g, i * cw + cw / 2, ch / 2 + 2));
    },
    false,
  );
  atlas.generateMipmaps = false;
  atlas.minFilter = THREE.LinearFilter;
  return atlas;
}

const vertexShader = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime, uHover, uSeed, uMode, uPulse, uArtAspect;
  uniform vec2 uMouse, uPulseAt, uGrid, uImgScale;
  uniform vec4 uArt;
  uniform sampler2D uGlyphs, uImage;
  uniform vec3 uBg, uA, uB, uC;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
  }
  vec2 aspectD(vec2 d){ return d * vec2(1.0, uArtAspect); }

  // the cursor is a vortex; a click is an expanding ring
  vec2 stir(vec2 p){
    vec2 q = p - uMouse;
    float f = exp(-dot(aspectD(q), aspectD(q)) * 26.0) * uHover;
    float s = sin(f * 2.8), c = cos(f * 2.8);
    p = uMouse + mat2(c, -s, s, c) * q;
    vec2 dp = aspectD(p - uPulseAt);
    float dist = length(dp);
    float r = (1.0 - uPulse) * 0.9;
    p += normalize(dp + 1e-5) * sin((dist - r) * 38.0) * exp(-abs(dist - r) * 10.0) * uPulse * 0.035;
    return p;
  }
  float field(vec2 p){
    float t = uTime * 0.05;
    p = p * vec2(2.0, 2.0 * uArtAspect) + uSeed * 3.1;
    vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 1.3), fbm(p + 3.5 * q + vec2(8.3, 2.8) - t * 0.7));
    return fbm(p + 3.5 * r);
  }
  vec3 pal(float v){ return mix(mix(uA, uB, smoothstep(0.0, 0.6, v)), uC, smoothstep(0.55, 1.0, v)); }
  float glyph(float idx, vec2 cuv){
    cuv.x = clamp(cuv.x, 0.04, 0.96);
    return texture2D(uGlyphs, vec2((idx + cuv.x) / 16.0, cuv.y)).r;
  }

  void main(){
    vec2 a = (vUv - uArt.xy) / (uArt.zw - uArt.xy);
    if (a.x < 0.0 || a.y < 0.0 || a.x > 1.0 || a.y > 1.0) { gl_FragColor = vec4(uBg, 1.0); return; }
    vec2 cell = floor(a * uGrid);
    vec2 cuv = fract(a * uGrid);
    vec2 cc = (cell + 0.5) / uGrid;
    vec2 dm = aspectD(cc - uMouse);
    float near = exp(-dot(dm, dm) * 36.0) * uHover;
    float tick = floor(uTime * 14.0);
    bool scramble = near > 0.3 && hash(cell + tick) > 0.5;
    float rnd = 1.0 + floor(hash(cell * 1.7 + tick) * 15.0);
    vec3 col;
    if (uMode < 0.5) {
      float v = smoothstep(0.22, 0.78, field(stir(cc)));
      float g = glyph(scramble ? rnd : floor(v * 15.0), cuv);
      col = mix(uBg, pal(v) + uC * near * 0.4, g);
    } else if (uMode < 1.5) {
      float vs = field(stir(a));
      vec3 m = pal(smoothstep(0.2, 0.9, vs));
      m += uC * 0.25 * smoothstep(0.035, 0.0, abs(fract(vs * 9.0) - 0.5) - 0.45);
      float vc = smoothstep(0.2, 0.9, field(stir(cc)));
      vec3 asc = mix(uA * 0.7, mix(uB, uC, vc) * 1.2, glyph(scramble ? rnd : floor(vc * 15.0), cuv));
      float lens = smoothstep(0.24, 0.13, length(aspectD(a - uMouse))) * uHover;
      col = mix(m, asc, lens);
    } else {
      vec2 iu = 0.5 + (stir(cc) - 0.5) * uImgScale;
      vec3 im = texture2D(uImage, iu).rgb;
      float l = pow(clamp(dot(im, vec3(0.299, 0.587, 0.114)) * 2.4, 0.0, 1.0), 0.6);
      float g = glyph(scramble ? rnd : floor(l * 15.0), cuv);
      col = mix(uBg, im * 2.4 + uC * near * 0.5, g);
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

export type LivePosterOptions = {
  w: number;
  h: number;
  mode: 0 | 1 | 2;
  colors: [string, string, string, string]; // paper, low, mid, high
  title: string;
  sub: string;
  ink: string;
  seed?: number;
  image?: THREE.Texture;
  glow?: number;
};

export function makeLivePoster(o: LivePosterOptions) {
  const RW = 512;
  const RH = Math.round((RW * o.h) / o.w);
  const rt = new THREE.WebGLRenderTarget(RW, RH, { depthBuffer: false });
  rt.texture.generateMipmaps = true;
  rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
  rt.texture.anisotropy = 8;

  // art fills the sheet above a caption strip
  const art = new THREE.Vector4(0.07, 0.24, 0.93, 1 - 0.07 * (o.w / o.h));
  const artW = (art.z - art.x) * o.w;
  const artH = (art.w - art.y) * o.h;
  const cols = 42;
  const rows = Math.round(artH / (artW / cols / CELL_ASPECT));
  const col = (hex: string) => new THREE.Color(hex);

  const uniforms = {
    uTime: { value: 0 },
    uHover: { value: 0 },
    uSeed: { value: o.seed ?? 0 },
    uMode: { value: o.mode },
    uPulse: { value: 0 },
    uArtAspect: { value: artH / artW },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uPulseAt: { value: new THREE.Vector2(0.5, 0.5) },
    uGrid: { value: new THREE.Vector2(cols, rows) },
    uImgScale: { value: new THREE.Vector2(1, 1) },
    uArt: { value: art },
    uGlyphs: { value: glyphAtlas() },
    uImage: { value: o.image ?? glyphAtlas() },
    uBg: { value: col(o.colors[0]) },
    uA: { value: col(o.colors[1]) },
    uB: { value: col(o.colors[2]) },
    uC: { value: col(o.colors[3]) },
  };
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const quadCam = new THREE.Camera();

  const group = makeFrame(o.w, o.h);
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(o.w, o.h),
    new THREE.MeshStandardMaterial({ map: rt.texture, emissiveMap: rt.texture, emissive: 0xffffff, emissiveIntensity: o.glow ?? 0.1, roughness: 0.72 }),
  );
  sheet.position.z = 0.004;
  sheet.receiveShadow = true;
  group.add(sheet);

  // caption, printed on the paper below the art
  const capH = Math.round(1024 * (art.y * o.h) / o.w);
  const caption = canvasTexture(1024, capH, (c) => {
    c.clearRect(0, 0, 1024, capH);
    (c as unknown as { fontStretch: string }).fontStretch = 'expanded';
    let size = 92;
    c.font = `800 ${size}px ${SANS}`;
    while (c.measureText(o.title).width > 1024 - 144 && size > 40) c.font = `800 ${(size -= 4)}px ${SANS}`;
    c.fillStyle = o.ink;
    c.fillText(o.title, 72, capH * 0.5);
    (c as unknown as { fontStretch: string }).fontStretch = 'normal';
    c.font = `400 26px ${MONO}`;
    c.globalAlpha = 0.7;
    c.fillText(o.sub, 72, capH * 0.5 + 56);
  });
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(o.w, art.y * o.h), new THREE.MeshStandardMaterial({ map: caption, transparent: true, roughness: 0.72 }));
  cap.position.set(0, -o.h / 2 + (art.y * o.h) / 2, 0.005);
  group.add(cap);

  const bounds = new THREE.Sphere();
  let hover = 0;
  let lastRender = -1;
  let seedTarget = uniforms.uSeed.value;
  const toArt = (uv: THREE.Vector2, out: THREE.Vector2) => out.set((uv.x - art.x) / (art.z - art.x), (uv.y - art.y) / (art.w - art.y));

  return {
    group,
    /** Advance and repaint. uv is the cursor on the sheet, or null. */
    update(renderer: THREE.WebGLRenderer, frustum: THREE.Frustum, dt: number, time: number, uv: THREE.Vector2 | null, fps: number) {
      hover += ((uv ? 1 : 0) - hover) * (1 - Math.exp(-dt * 6));
      if (uv) {
        const m = toArt(uv, new THREE.Vector2());
        uniforms.uMouse.value.lerp(m, 1 - Math.exp(-dt * 12));
      }
      uniforms.uHover.value = hover;
      uniforms.uPulse.value = Math.max(0, uniforms.uPulse.value - dt * 0.9);
      uniforms.uSeed.value += (seedTarget - uniforms.uSeed.value) * (1 - Math.exp(-dt * 1.5));
      uniforms.uTime.value = time;
      if (o.image?.image && uniforms.uImgScale.value.x === 1 && uniforms.uImgScale.value.y === 1) {
        const im = o.image.image as { width: number; height: number };
        const ia = im.width / im.height;
        const wa = artW / artH;
        if (ia > wa) uniforms.uImgScale.value.set(wa / ia, 1);
        else uniforms.uImgScale.value.set(1, ia / wa);
      }
      if (time - lastRender < 1 / fps && lastRender >= 0) return;
      group.getWorldPosition(bounds.center);
      bounds.radius = o.h;
      if (lastRender >= 0 && !frustum.intersectsSphere(bounds)) return;
      lastRender = time;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      renderer.render(quadScene, quadCam);
      renderer.setRenderTarget(prev);
    },
    /** A click: a ripple from that point, and the fluid drifts somewhere new. */
    pulse(uv: THREE.Vector2) {
      toArt(uv, uniforms.uPulseAt.value);
      uniforms.uPulse.value = 1;
      seedTarget += 0.6;
    },
  };
}

export type LivePoster = ReturnType<typeof makeLivePoster>;
