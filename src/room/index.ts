// The room: a night-time workroom the camera walks through as the page scrolls.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { atlas, atlasLog, experience, projectGroups, toolkit } from '../data.ts';
import { asciiBlueprint } from './ascii.ts';
import { makeCityscape } from './city.ts';
import { mergeStatic } from './merge.ts';
import { makeLivePoster, type LivePoster } from './livePoster.ts';
import type { Stereo } from './music.ts';
import {
  cardTexture,
  checklistTexture,
  corkTexture,
  labelTexture,
  paintMonitor,
  receiptTexture,
  rugTexture,
  weaveTexture,
  spineTexture,
  stickyTexture,
} from './paint.ts';
import {
  kraftTexture,
  makeArcade,
  makeArchiveBox,
  makeBeam,
  makeBook,
  makeDeskMat,
  makeDust,
  makeFrame,
  makeKeyboard,
  makeMonitor,
  makeMouse,
  makeMug,
  makePaper,
  makePin,
  makePinboard,
  makeTape,
  makeTensegrity,
  makeThread,
  makeWindowFrame,
  shadowed,
} from './props.ts';

export const CHAPTERS = ['top', 'atlas', 'work', 'games', 'experience', 'about', 'contact'] as const;

export type Pick =
  | { kind: 'chapter'; id: (typeof CHAPTERS)[number] }
  | { kind: 'project'; name: string }
  | { kind: 'lamp' }
  | { kind: 'stereo' }
  | { kind: 'poster' };

type Shot = { pos: [number, number, number]; look: [number, number, number]; fov: number; ox: number; oy: number };

// Room bounds (metres): x -3..3, z -2.5 (back wall) .. 4, y 0..3
const DESK = new THREE.Vector3(-1.2, 0, -1.98);
const DESK_TOP = 0.788;
const SHELF = new THREE.Vector3(1.95, 0, -2.27);
const ARCADE = new THREE.Vector3(2.98, 0, -0.5);
const BOARD = new THREE.Vector3(-2.985, 1.55, -0.95);
const WIN = { x: 0.62, y: 1.68, w: 1.12, h: 1.42 };
const HANG = new THREE.Vector3(-0.35, 3.0, -0.75);

const SHOTS_DESKTOP: Shot[] = [
  { pos: [0.95, 1.62, 3.75], look: [0.05, 1.1, -1.4], fov: 45, ox: 0.04, oy: 0.02 },
  { pos: [-1.17, 1.22, -0.72], look: [-1.2, 1.12, -2.2], fov: 34, ox: 0.23, oy: 0 },
  { pos: [0.3, 1.28, 0.3], look: [1.95, 1.02, -2.27], fov: 42, ox: 0.22, oy: 0 },
  { pos: [0.05, 1.42, 1.5], look: [2.8, 1.24, -0.06], fov: 42, ox: 0.25, oy: 0 },
  { pos: [-0.2, 1.5, 0.75], look: [-2.98, 1.47, -1.05], fov: 40, ox: 0.31, oy: 0 },
  { pos: [-0.05, 1.42, 0.1], look: [0.62, 1.62, -2.6], fov: 42, ox: 0.2, oy: 0 },
  { pos: [0.1, 1.38, 0.9], look: [-1.1, 0.98, -1.95], fov: 40, ox: 0.18, oy: 0 },
];
const SHOTS_MOBILE: Shot[] = [
  { pos: [0.6, 1.75, 4.6], look: [-0.3, 1.05, -1.4], fov: 58, ox: 0, oy: 0.2 },
  { pos: [-1.05, 1.3, -0.6], look: [-1.2, 1.12, -2.2], fov: 52, ox: 0, oy: 0.2 },
  { pos: [0.9, 1.4, 0.7], look: [1.95, 1.0, -2.25], fov: 54, ox: 0, oy: 0.2 },
  { pos: [1.0, 1.45, 1.0], look: [2.6, 1.15, -0.5], fov: 54, ox: 0, oy: 0.2 },
  { pos: [-0.2, 1.5, 1.3], look: [-2.98, 1.45, -1.0], fov: 54, ox: 0, oy: 0.2 },
  { pos: [0.4, 1.45, 0.6], look: [0.65, 1.6, -2.6], fov: 54, ox: 0, oy: 0.18 },
  { pos: [0.3, 1.5, 1.6], look: [-1.1, 0.98, -1.95], fov: 54, ox: 0, oy: 0.2 },
];

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uFade: { value: 0 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; uniform float uFade; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      float ca = 0.0028 * dot(d,d) * 4.0;
      vec3 c = vec3(texture2D(tDiffuse, vUv + d*ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*ca).b);
      float vig = smoothstep(0.9, 0.2, length(d * vec2(1.0, 0.9)));
      c *= mix(0.42, 1.0, vig);
      // cool the shadows, keep highlights warm
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(c, c * vec3(0.9, 1.0, 1.12), smoothstep(0.35, 0.0, l) * 0.5);
      c += (rnd(vUv * uRes + fract(uTime * 7.0) * 91.0) - 0.5) * 0.045;
      gl_FragColor = vec4(c * uFade, 1.0);
    }`,
};

export type RoomOptions = {
  canvas: HTMLCanvasElement;
  mobile: boolean;
  reduced: boolean;
  onProgress: (p: number) => void;
  stereo: Stereo;
};

export async function createRoom(opts: RoomOptions) {
  const { canvas, mobile, reduced, stereo } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.FogExp2(0x060606, 0.035);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.1;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 2500);
  const shots = mobile ? SHOTS_MOBILE : SHOTS_DESKTOP;

  // ------------------------------------------------------------ loading
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, loaded, total) => opts.onProgress(loaded / total);
  const gltf = new GLTFLoader(manager);
  const texLoader = new THREE.TextureLoader(manager);
  // Transmission makes three.js render the whole scene a second time every frame; at the
  // size these glass parts appear, plain translucency looks the same.
  const noTransmission = (root: THREE.Object3D) => {
    root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (m && m.transmission > 0) {
        m.transmission = 0;
        m.transparent = true;
        m.opacity = 0.45;
        m.depthWrite = false;
      }
    });
    return root;
  };
  const loadModel = (id: string) => gltf.loadAsync(`/models/${id}/${id}.gltf`).then((g) => noTransmission(shadowed(g.scene)));
  const tex = (path: string, srgb: boolean, repeat: [number, number]) => {
    const t = texLoader.load(path);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('400 20px "Martian Mono"'),
    document.fonts.load('800 40px Archivo'),
    document.fonts.load('500 30px Archivo'),
    document.fonts.load('600 40px Caveat'),
  ]).catch(() => undefined);

  const gameTex = ['cyberscape', 'titans', 'tictactoe'].map((g) => {
    const t = texLoader.load(`/games/${g}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });

  const [desk, lamp, shelves, plant, hanging, box, boombox, chair, crate, clock, binder] = await Promise.all([
    loadModel('metal_office_desk'),
    loadModel('desk_lamp_arm_01'),
    loadModel('steel_frame_shelves_01'),
    loadModel('potted_plant_02'),
    loadModel('hanging_industrial_lamp'),
    loadModel('cardboard_box_01'),
    loadModel('boombox'),
    loadModel('mid_century_lounge_chair'),
    loadModel('wooden_crate_01'),
    loadModel('alarm_clock_01'),
    loadModel('binder_notebook'),
  ]);

  // ------------------------------------------------------------ shell
  const floorMat = new THREE.MeshStandardMaterial({
    map: tex('/textures/dark_wooden_planks_diffuse.webp', true, [3.2, 3.2]),
    normalMap: tex('/textures/dark_wooden_planks_nor_gl.webp', false, [3.2, 3.2]),
    roughnessMap: tex('/textures/dark_wooden_planks_rough.webp', false, [3.2, 3.2]),
    aoMap: tex('/textures/dark_wooden_planks_arm.webp', false, [3.2, 3.2]),
    color: 0x8a7a6c,
    roughness: 0.9,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6.5), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.75);
  floor.receiveShadow = true;
  scene.add(floor);

  const wallTex = (rep: [number, number]) => ({
    map: tex('/textures/painted_plaster_wall_diffuse.webp', true, rep),
    normalMap: tex('/textures/painted_plaster_wall_nor_gl.webp', false, rep),
    roughnessMap: tex('/textures/painted_plaster_wall_rough.webp', false, rep),
  });
  const wallColor = 0x55625c;
  const backShape = new THREE.Shape();
  backShape.moveTo(-3, 0);
  backShape.lineTo(3, 0);
  backShape.lineTo(3, 3);
  backShape.lineTo(-3, 3);
  backShape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(WIN.x - WIN.w / 2, WIN.y - WIN.h / 2);
  hole.lineTo(WIN.x + WIN.w / 2, WIN.y - WIN.h / 2);
  hole.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h / 2);
  hole.lineTo(WIN.x - WIN.w / 2, WIN.y + WIN.h / 2);
  hole.closePath();
  backShape.holes.push(hole);
  const backGeo = new THREE.ShapeGeometry(backShape);
  const uv = backGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
  const back = new THREE.Mesh(backGeo, new THREE.MeshStandardMaterial({ ...wallTex([1, 1]), color: wallColor, roughness: 0.95 }));
  back.position.z = -2.5;
  back.receiveShadow = true;
  scene.add(back);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 3), new THREE.MeshStandardMaterial({ ...wallTex([3.25, 1.5]), color: wallColor, roughness: 0.95 }));
    w.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
    w.position.set(s * 3, 1.5, 0.75);
    w.receiveShadow = true;
    scene.add(w);
  }
  // lower wall: a deeper shade under a dado rail
  const DADO = 0.92;
  const lowerMat = (rep: [number, number]) =>
    new THREE.MeshStandardMaterial({ ...wallTex(rep), color: 0x232a27, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x1a1f1d, roughness: 0.5 });
  for (const [w, x, z, ry] of [
    [6, 0, -2.5, 0],
    [6.5, -3, 0.75, Math.PI / 2],
    [6.5, 3, 0.75, -Math.PI / 2],
  ] as const) {
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(w, DADO), lowerMat([w / 2, DADO / 2]));
    lower.position.set(x, DADO / 2, z);
    lower.rotation.y = ry;
    lower.translateZ(0.002);
    lower.receiveShadow = true;
    scene.add(lower);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.022), railMat);
    rail.position.set(x, DADO, z);
    rail.rotation.y = ry;
    rail.translateZ(0.011);
    rail.castShadow = rail.receiveShadow = true;
    scene.add(rail);
  }
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(6, 6.5), new THREE.MeshStandardMaterial({ color: 0x1a1a19, roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3, 0.75);
  scene.add(ceiling);
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x1d211f, roughness: 0.6 });
  const skirt = (w: number, x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.016), skirtMat);
    m.position.set(x, 0.045, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    scene.add(m);
  };
  skirt(6, 0, -2.49, 0);
  skirt(6.5, -2.99, 0.75, Math.PI / 2);
  skirt(6.5, 2.99, 0.75, Math.PI / 2);

  // window: reveal, frame, glass and the city outside
  const revealMat = new THREE.MeshStandardMaterial({ color: 0x3e4843, roughness: 0.95 });
  const rd = 0.22;
  for (const [w, h, x, y] of [
    [WIN.w, 0.02, WIN.x, WIN.y + WIN.h / 2],
    [WIN.w, 0.02, WIN.x, WIN.y - WIN.h / 2],
    [0.02, WIN.h, WIN.x - WIN.w / 2, WIN.y],
    [0.02, WIN.h, WIN.x + WIN.w / 2, WIN.y],
  ]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, h, rd), revealMat);
    r.position.set(x, y, -2.5 - rd / 2);
    r.receiveShadow = true;
    scene.add(r);
  }
  const winFrame = makeWindowFrame(WIN.w, WIN.h);
  winFrame.position.set(WIN.x, WIN.y, -2.5 - rd + 0.04);
  scene.add(winFrame);
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(WIN.w, WIN.h),
    new THREE.MeshPhysicalMaterial({ color: 0x8899aa, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.12, envMapIntensity: 3 }),
  );
  glass.position.set(WIN.x, WIN.y, -2.5 - rd + 0.05);
  scene.add(glass);
  const city = makeCityscape();
  scene.add(city.group);

  // rug
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.012, 1.7), [
    new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
    new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1, bumpMap: weaveTexture(), bumpScale: 1.5 }),
    new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
  ]);
  rug.position.set(-0.35, 0.006, -0.55);
  rug.receiveShadow = true;
  scene.add(rug);

  // ------------------------------------------------------------ desk setup
  desk.position.copy(DESK);
  scene.add(desk);
  const top = DESK_TOP;
  const deskMat = makeDeskMat(0.95, 0.42);
  deskMat.position.set(DESK.x + 0.05, top, DESK.z + 0.12);
  scene.add(deskMat);

  const monCanvas = document.createElement('canvas');
  monCanvas.width = 2048;
  monCanvas.height = 1152;
  const monCtx = monCanvas.getContext('2d')!;
  const monTex = new THREE.CanvasTexture(monCanvas);
  monTex.colorSpace = THREE.SRGBColorSpace;
  monTex.anisotropy = 8;
  const monitor = makeMonitor(monTex);
  monitor.group.position.set(DESK.x, top, DESK.z - 0.2);
  scene.add(monitor.group);

  const kb = makeKeyboard();
  kb.position.set(DESK.x, top + 0.004, DESK.z + 0.13);
  scene.add(kb);
  const mouse = makeMouse();
  mouse.position.set(DESK.x + 0.33, top + 0.004, DESK.z + 0.15);
  mouse.rotation.y = -0.12;
  scene.add(mouse);
  const mug = makeMug();
  mug.group.position.set(DESK.x + 0.68, top, DESK.z + 0.02);
  mug.group.rotation.y = 2.4;
  scene.add(mug.group);
  const toy = makeTensegrity();
  toy.position.set(DESK.x + 0.55, top, DESK.z - 0.3);
  toy.rotation.y = 0.4;
  scene.add(toy);
  clock.position.set(DESK.x + 0.4, top, DESK.z - 0.32);
  clock.rotation.y = -0.5;
  scene.add(clock);
  binder.position.set(DESK.x - 0.62, top, DESK.z + 0.1);
  binder.rotation.y = 0.25;
  binder.scale.setScalar(0.8);
  scene.add(binder);

  lamp.position.set(DESK.x - 0.72, top, DESK.z - 0.28);
  lamp.rotation.y = Math.PI * 0.78;
  scene.add(lamp);
  // the model's bulb sits at local (0, 0.695, -0.176)
  const bulbLocal = new THREE.Vector3(0, 0.69, -0.17);
  lamp.updateMatrixWorld(true);
  const bulbWorld = bulbLocal.clone().applyMatrix4(lamp.matrixWorld);
  let lampLight: THREE.MeshStandardMaterial | undefined;
  lamp.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m && m.name?.endsWith('_light')) lampLight = m;
  });

  plant.position.set(-2.55, 0, -2.0);
  plant.rotation.y = 1.2;
  scene.add(plant);
  crate.position.set(WIN.x, 0, -2.22);
  scene.add(crate);
  boombox.position.set(WIN.x + 0.02, 0.342, -2.27);
  boombox.scale.setScalar(0.85);
  scene.add(boombox);
  boombox.updateMatrixWorld(true);
  const bbBox = new THREE.Box3().setFromObject(boombox);
  const bbSize = bbBox.getSize(new THREE.Vector3());
  const bbCenter = bbBox.getCenter(new THREE.Vector3());
  const eqCanvas = document.createElement('canvas');
  eqCanvas.width = 256;
  eqCanvas.height = 96;
  const eqCtx = eqCanvas.getContext('2d')!;
  const eqTex = new THREE.CanvasTexture(eqCanvas);
  eqTex.colorSpace = THREE.SRGBColorSpace;
  // find the body's real top and front face (the antenna and handle inflate the bounds)
  const probe = new THREE.Raycaster();
  const inward = new THREE.Vector3(0, 0, -1);
  let bodyTop = bbBox.min.y;
  for (let y = bbBox.min.y + 0.004; y < bbBox.max.y; y += 0.003) {
    probe.set(new THREE.Vector3(bbCenter.x, y, bbBox.max.z + 0.3), inward);
    if (!probe.intersectObject(boombox, true).length) break;
    bodyTop = y;
  }
  const bodyH = bodyTop - bbBox.min.y;
  const eqY = bbBox.min.y + bodyH * 0.82;
  probe.set(new THREE.Vector3(bbCenter.x, eqY, bbBox.max.z + 0.3), inward);
  const face = probe.intersectObject(boombox, true)[0]?.point.z ?? bbBox.max.z;
  const eqW = bbSize.x * 0.26;
  const eq = new THREE.Mesh(new THREE.PlaneGeometry(eqW, eqW / 2.67), new THREE.MeshBasicMaterial({ map: eqTex, toneMapped: false }));
  eq.position.set(bbCenter.x, eqY, face + 0.003);
  scene.add(eq);
  const eqGlow = new THREE.PointLight(0xff7a45, 0, 0.9, 2);
  eqGlow.position.set(bbCenter.x, eqY, face + 0.12);
  scene.add(eqGlow);
  const soundAt = new THREE.Vector3(bbCenter.x, bbBox.min.y + bodyH / 2, face);
  const bands = new Array(8).fill(0);
  const peaks = new Array(8).fill(0);
  const paintEq = (on: boolean, time: number) => {
    const c = eqCtx;
    c.fillStyle = '#120c08';
    c.fillRect(0, 0, 256, 96);
    const bw = 24;
    for (let i = 0; i < 8; i++) {
      const v = on ? bands[i] : 0.04 + 0.03 * Math.sin(time * 1.5 + i);
      peaks[i] = Math.max(v, peaks[i] - 0.012);
      const segs = 7;
      for (let k = 0; k < segs; k++) {
        const lit = k / segs < v;
        c.fillStyle = lit ? (k > 4 ? '#ffd27a' : '#ff5a36') : 'rgba(255, 90, 54, 0.12)';
        c.fillRect(16 + i * (bw + 6), 84 - k * 11, bw, 8);
      }
      const pk = Math.min(segs - 1, Math.floor(peaks[i] * segs));
      if (on) {
        c.fillStyle = '#fff1d6';
        c.fillRect(16 + i * (bw + 6), 84 - pk * 11, bw, 3);
      }
    }
    eqTex.needsUpdate = true;
  };
  paintEq(false, 0);
  boombox.userData.pick = { kind: 'stereo' } satisfies Pick;
  boombox.userData.label = 'Play the stereo';
  chair.position.set(-2.05, 0, 1.35);
  chair.rotation.y = 2.45;
  scene.add(chair);
  hanging.position.copy(HANG).add(new THREE.Vector3(0, 0.5, 0));
  scene.add(hanging);
  let hangGlass: THREE.MeshStandardMaterial | undefined;
  hanging.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m && m.name?.endsWith('_glass')) hangGlass = m;
  });

  // ------------------------------------------------------------ shelves + projects
  const sb = new THREE.Box3().setFromObject(shelves);
  const sh = sb.max.y - sb.min.y;
  shelves.scale.setScalar(1.95 / sh);
  shelves.updateMatrixWorld(true);
  sb.setFromObject(shelves);
  shelves.position.set(SHELF.x - (sb.min.x + sb.max.x) / 2, -sb.min.y, -2.49 - sb.min.z);
  scene.add(shelves);
  shelves.updateMatrixWorld(true);
  sb.setFromObject(shelves);
  const shelfW = sb.max.x - sb.min.x;
  const shelfD = sb.max.z - sb.min.z;
  const shelfCx = (sb.min.x + sb.max.x) / 2;
  const shelfCz = (sb.min.z + sb.max.z) / 2;
  // find the shelf boards by casting down through the unit
  const levels: number[] = [];
  const ray = new THREE.Raycaster();
  for (const dx of [-0.25, 0, 0.25]) {
    for (const dz of [-0.08, 0.08]) {
      ray.set(new THREE.Vector3(shelfCx + dx * shelfW, 3, shelfCz + dz * shelfD), new THREE.Vector3(0, -1, 0));
      for (const hit of ray.intersectObject(shelves, true)) {
        const n = hit.face?.normal.clone().transformDirection(hit.object.matrixWorld);
        if (n && n.y > 0.7 && !levels.some((l) => Math.abs(l - hit.point.y) < 0.05)) levels.push(hit.point.y);
      }
    }
  }
  levels.sort((a, b) => a - b);
  if (levels.length < 3) {
    levels.length = 0;
    for (let i = 0; i < 5; i++) levels.push(0.06 + i * 0.44);
  }

  const kraft = kraftTexture(7);
  const allProjects = projectGroups.filter((g) => g.title !== 'Games').flatMap((g) => g.items.map((p) => ({ ...p, accent: g.title === 'Systems' })));
  const boxes: { obj: THREE.Object3D; name: string; out: number; baseZ: number }[] = [];
  const pickables: THREE.Object3D[] = [];
  const bw = Math.min(0.29, (shelfW - 0.08) / 3);
  // the highest boards hold books; projects fill the boards below, three to a board
  const boardsForBoxes = levels.filter((l) => l > 0.2 && l < 1.75).slice(-3).reverse();
  let bi = 0;
  for (const lv of boardsForBoxes) {
    const next = levels.find((l) => l > lv + 0.1) ?? lv + 0.4;
    const bh = Math.min(0.26, next - lv - 0.05);
    for (let k = 0; k < 3 && bi < allProjects.length; k++, bi++) {
      const p = allProjects[bi];
      const b = makeArchiveBox(bw - 0.012, bh, Math.min(0.34, shelfD - 0.04), labelTexture(p.name, p.stack, p.accent), kraft);
      const x = shelfCx + (k - 1) * bw;
      const z = shelfCz + 0.005;
      b.position.set(x, lv + 0.002, z);
      b.rotation.y = (Math.random() - 0.5) * 0.04;
      b.userData.pick = { kind: 'project', name: p.name } satisfies Pick;
      b.userData.label = `Open ${p.name}`;
      scene.add(b);
      boxes.push({ obj: b, name: p.name, out: 0, baseZ: z });
      pickables.push(b);
    }
  }
  // the remaining projects (if any board was missing) stack on the floor
  for (; bi < allProjects.length; bi++) {
    const p = allProjects[bi];
    const b = makeArchiveBox(0.3, 0.24, 0.34, labelTexture(p.name, p.stack, p.accent), kraft);
    b.position.set(shelfCx - 0.6, (bi - 7) * 0.245, -2.2);
    b.userData.pick = { kind: 'project', name: p.name } satisfies Pick;
    b.userData.label = `Open ${p.name}`;
    scene.add(b);
    boxes.push({ obj: b, name: p.name, out: 0, baseZ: -2.2 });
    pickables.push(b);
  }
  // toolkit as books on the top board
  const bookLevel = levels.filter((l) => l < 1.9).at(-1) ?? 1.7;
  const langs = toolkit[0][1];
  const palette: [string, string, number][] = [
    ['#4a1d1a', '#e6c79a', 0x4a1d1a],
    ['#1d2a3a', '#d9d2c2', 0x1d2a3a],
    ['#23301f', '#e2d6b8', 0x23301f],
    ['#6a4a1a', '#f1e6cf', 0x6a4a1a],
    ['#1b1b1d', '#ff7a52', 0x1b1b1d],
    ['#d9d0bd', '#1d1c1a', 0xd9d0bd],
  ];
  let bx = shelfCx - shelfW / 2 + 0.08;
  langs.forEach((l, i) => {
    const [bg, fg, cover] = palette[i % palette.length];
    const w = 0.038 + (i % 3) * 0.008;
    const h = 0.22 + ((i * 37) % 5) * 0.012;
    const book = makeBook(w, h, 0.17, spineTexture(l, bg, fg), cover);
    book.position.set(bx + w / 2, bookLevel + 0.002, shelfCz + 0.06);
    scene.add(book);
    bx += w + 0.004;
  });
  box.position.set(shelfCx - 0.05, levels[0] + 0.002, shelfCz);
  box.scale.setScalar(0.85);
  box.rotation.y = 0.12;
  scene.add(box);

  // ------------------------------------------------------------ arcade
  const arcade = makeArcade(gameTex);
  arcade.group.position.copy(ARCADE);
  arcade.group.rotation.y = -Math.PI / 2;
  arcade.group.userData.pick = { kind: 'chapter', id: 'games' } satisfies Pick;
  arcade.group.userData.label = 'Play the games';
  scene.add(arcade.group);
  pickables.push(arcade.group);

  monitor.group.userData.pick = { kind: 'chapter', id: 'atlas' } satisfies Pick;
  monitor.group.userData.label = 'Open Atlas';
  pickables.push(monitor.group);
  pickables.push(boombox);
  lamp.userData.pick = { kind: 'lamp' } satisfies Pick;
  lamp.userData.label = 'Switch the lamp';
  pickables.push(lamp);

  // ------------------------------------------------------------ pinboard
  const BW = 1.9;
  const BH = 1.12;
  const board = makePinboard(BW, BH, corkTexture());
  board.position.copy(BOARD);
  board.rotation.y = Math.PI / 2;
  scene.add(board);
  const cards: { obj: THREE.Object3D; lift: number }[] = [];
  const pins: THREE.Vector3[] = [];
  const entries = [
    ...experience.map((r) => ({ org: r.org.replace(', NIT Trichy', ''), role: r.role, when: r.when, status: r.status })),
    { org: 'NIT Trichy', role: 'B.Tech, Computer Science', when: '2024 – 2028', status: undefined },
  ];
  // timeline left to right: oldest first
  const order = [4, 3, 2, 1, 0];
  const slots: [number, number, number][] = [
    [-0.72, 0.24, 0.05],
    [-0.45, -0.18, -0.04],
    [-0.15, 0.23, 0.03],
    [0.1, -0.16, -0.05],
    [0.3, 0.27, 0.06],
  ];
  const pinColors = [0x2a2a2a, 0xc9a24a, 0x2f5fa8, 0xd8321a, 0xd8321a];
  order.forEach((ei, k) => {
    const e = entries[ei];
    const cw = 0.34;
    const ch = cw * (400 / 640);
    const card = makePaper(cw, ch, cardTexture(e.org, e.role, e.when, e.status), 0.012);
    const holder = new THREE.Group();
    holder.add(card);
    const [x, y, r] = slots[k];
    holder.position.set(x, y, 0.016);
    holder.rotation.z = r;
    const pin = makePin(pinColors[k]);
    pin.position.set(0, ch / 2 - 0.013, 0.001);
    holder.add(pin);
    board.add(holder);
    holder.userData.pick = { kind: 'chapter', id: 'experience' } satisfies Pick;
    holder.userData.label = e.org;
    pickables.push(holder);
    cards.push({ obj: holder, lift: 0 });
    board.updateMatrixWorld(true);
    pins.push(new THREE.Vector3(x + Math.sin(-r) * (ch / 2 - 0.013), y + Math.cos(r) * (ch / 2 - 0.013), 0.03));
  });
  board.add(makeThread(pins));

  // the rest of the board: Atlas's plan, its latest commits, and notes to self
  const pinPaper = (mesh: THREE.Object3D, x: number, y: number, r: number, z = 0.016) => {
    const h = new THREE.Group();
    h.add(mesh);
    h.position.set(x, y, z);
    h.rotation.z = r;
    board.add(h);
    return h;
  };
  const short: [string, boolean][] = [
    ['WAL + recovery', true],
    ['MemTable, SSTables', true],
    ['Snapshots', true],
    ['Compaction', true],
    ['kill -9 crash test', true],
    ['Raft election', false],
    ['Log replication', false],
    ['KV service', false],
    ['gRPC cluster', false],
  ];
  const listW = 0.27;
  const list = pinPaper(makePaper(listW, listW * (660 / 512), checklistTexture('Atlas', short), 0.014, { transparent: true }), 0.6, 0.2, -0.035);
  const tape = makeTape(0.09, 0.028, 0xd8c79a);
  tape.position.set(0, listW * (660 / 512) * 0.5 - 0.008, 0.006);
  tape.rotation.z = 0.08;
  list.add(tape);
  const rcW = 0.1;
  const rc = pinPaper(makePaper(rcW, rcW * 3, receiptTexture('ATLAS  git log', atlasLog.slice(0, 9)), 0.02, { transparent: true }), 0.85, 0.06, 0.025);
  const rcPin = makePin(0x2a2a2a);
  rcPin.position.set(0, rcW * 1.5 - 0.016, 0.002);
  rc.add(rcPin);
  const next = atlas.steps.find((s) => !s.done)?.label ?? '';
  const stickies: [string[], string, number, number, number][] = [
    [['Next:', ...next.replace('Raft leader', 'Raft leader\n').split('\n').map((l) => l.trim())], '#f4d35e', 0.52, -0.32, 0.07],
    [['Then: log', 'replication'], '#f7a1b6', 0.69, -0.35, -0.05],
    [['kill -9', 'test passes'], '#9fd3e6', 0.86, -0.3, 0.06],
  ];
  for (const [lines, paper, x, y, r] of stickies) pinPaper(makePaper(0.15, 0.15, stickyTexture(lines, paper), 0.016), x, y, r, 0.014);

  // ------------------------------------------------------------ posters
  // Clicking a poster never navigates: live prints ripple, the blueprint just names itself.
  const brass = new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 0.9, roughness: 0.35 });
  const pictureLights: THREE.SpotLight[] = [];
  const PW = 0.46;
  const PH = PW * (1448 / 1024);
  const place = (g: THREE.Object3D, pos: THREE.Vector3, ry: number, label: string) => {
    g.position.copy(pos);
    g.rotation.y = ry;
    g.userData.pick = { kind: 'poster' } satisfies Pick;
    g.userData.label = label;
    pickables.push(g);
    scene.add(g);
  };
  const blueprint = makeFrame(PW, PH);
  const bpArt = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: asciiBlueprint(), roughness: 0.7 }));
  bpArt.position.z = 0.004;
  bpArt.receiveShadow = true;
  blueprint.add(bpArt);
  place(blueprint, new THREE.Vector3(-1.78, 1.98, -2.49), 0, 'Atlas, the write path');

  const live: LivePoster[] = [];
  const hangLive = (p: LivePoster, pos: THREE.Vector3, ry: number, label: string) => {
    place(p.group, pos, ry, label);
    p.group.userData.live = p;
    live.push(p);
  };
  hangLive(
    makeLivePoster({ w: PW, h: PH, mode: 0, seed: 1.3, glow: 0.3, colors: ['#0d0c0b', '#5a1e0c', '#ff6a40', '#ffe4b8'], title: 'FLOW 01', sub: 'warped noise, drawn in characters', ink: '#ede6da' }),
    new THREE.Vector3(-1.16, 2.02, -2.49),
    0,
    'Stir it',
  );
  hangLive(
    makeLivePoster({ w: PW, h: PH, mode: 1, seed: 4.7, colors: ['#ebe5d8', '#0b1f3a', '#2a8fb0', '#f4ecdc'], title: 'INK 02', sub: 'marbled ink; it reads as text up close', ink: '#141312' }),
    new THREE.Vector3(-0.54, 1.98, -2.49),
    0,
    'Stir it',
  );

  const games = projectGroups.find((g) => g.title === 'Games')?.items ?? [];
  const posterGames: [number, string, number][] = [
    [0, 'Cyberscape', 0.12],
    [1, 'Titan’s Circuit', 0.64],
  ];
  for (const [ti, name, z] of posterGames) {
    const g = games.find((x) => x.name === name);
    hangLive(
      makeLivePoster({ w: PW, h: PH, mode: 2, glow: 0.25, colors: ['#09090b', '#000000', '#000000', '#ff5a36'], title: name.toUpperCase(), sub: g ? g.stack.join(' · ') : '', ink: '#ede6da', image: gameTex[ti] }),
      new THREE.Vector3(2.99, 1.66, z),
      -Math.PI / 2,
      name,
    );
    // a brass picture light over each print
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 16), brass);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(2.9, 1.66 + PH / 2 + 0.07, z);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.11, 8), brass);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(2.945, 1.66 + PH / 2 + 0.06, z);
    scene.add(bar, arm);
    const pl = new THREE.SpotLight(0xffd29a, 0, 1.4, 0.9, 0.8, 2);
    pl.position.set(2.88, 1.66 + PH / 2 + 0.05, z);
    pl.target.position.set(2.99, 1.55, z);
    scene.add(pl, pl.target);
    pictureLights.push(pl);
  }

  // ------------------------------------------------------------ lights
  scene.add(new THREE.HemisphereLight(0x2c3a58, 0x160f0a, 0.55));

  const deskSpot = new THREE.SpotLight(0xffb36a, 0, 0, 0.72, 0.8, 2);
  deskSpot.position.copy(bulbWorld);
  deskSpot.target.position.set(DESK.x - 0.15, top, DESK.z + 0.05);
  deskSpot.castShadow = true;
  deskSpot.shadow.mapSize.setScalar(mobile ? 512 : 2048);
  deskSpot.shadow.bias = -0.0004;
  deskSpot.shadow.normalBias = 0.02;
  deskSpot.shadow.camera.near = 0.05;
  scene.add(deskSpot, deskSpot.target);
  const deskGlow = new THREE.PointLight(0xffa860, 0, 1.6, 2);
  deskGlow.position.copy(bulbWorld).add(new THREE.Vector3(0, 0.04, 0));
  scene.add(deskGlow);

  const hangSpot = new THREE.SpotLight(0xffc27e, 0, 0, 0.82, 1, 2);
  hangSpot.position.copy(HANG).add(new THREE.Vector3(0, -0.78, 0));
  hangSpot.target.position.set(HANG.x, 0, HANG.z);
  hangSpot.castShadow = true;
  hangSpot.shadow.mapSize.setScalar(mobile ? 512 : 2048);
  hangSpot.shadow.bias = -0.0004;
  hangSpot.shadow.normalBias = 0.03;
  scene.add(hangSpot, hangSpot.target);
  const hangUp = new THREE.PointLight(0xffb070, 0, 2.2, 2);
  hangUp.position.copy(HANG).add(new THREE.Vector3(0, -0.6, 0));
  scene.add(hangUp);

  // ceiling track spots for the shelf and the pinboard
  const track = (pos: THREE.Vector3, target: THREE.Vector3, angle: number) => {
    const s = new THREE.SpotLight(0xffd2a0, 0, 0, angle, 0.9, 2);
    s.position.copy(pos);
    s.target.position.copy(target);
    s.castShadow = !mobile;
    s.shadow.mapSize.setScalar(1024);
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.02;
    scene.add(s, s.target);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 20), new THREE.MeshStandardMaterial({ color: 0x121212, metalness: 0.6, roughness: 0.4 }));
    can.position.copy(pos).add(new THREE.Vector3(0, 0.06, 0));
    can.lookAt(target);
    can.rotateX(Math.PI / 2);
    scene.add(can);
    return s;
  };
  const shelfSpot = track(new THREE.Vector3(SHELF.x - 0.1, 2.94, -1.1), new THREE.Vector3(SHELF.x, 0.9, -2.3), 0.5);
  const boardSpot = track(new THREE.Vector3(-1.9, 2.94, -0.95), new THREE.Vector3(-2.98, 1.5, -0.95), 0.55);

  const monLight = new THREE.RectAreaLight(0x9cc4ff, 0, monitor.size[0], monitor.size[1]);
  monLight.position.set(DESK.x, top + monitor.centerY, DESK.z - 0.18);
  monLight.lookAt(DESK.x, top + monitor.centerY - 0.05, DESK.z + 2);
  scene.add(monLight);

  const arcLight = new THREE.RectAreaLight(0x66aaff, 0, 0.46, 0.35);
  arcLight.position.set(ARCADE.x - 0.62, 1.3, ARCADE.z);
  arcLight.lookAt(ARCADE.x - 3, 1.2, ARCADE.z);
  scene.add(arcLight);
  const marqueeLight = new THREE.PointLight(0xff5a36, 0, 1.8, 2);
  marqueeLight.position.set(ARCADE.x - 0.95, 1.75, ARCADE.z);
  scene.add(marqueeLight);

  const winLight = new THREE.RectAreaLight(0x7b95e0, 0, WIN.w, WIN.h);
  winLight.position.set(WIN.x, WIN.y, -2.52);
  winLight.lookAt(WIN.x, WIN.y - 0.4, 0);
  scene.add(winLight);

  // visible light: beam under the hanging lamp and dust in it
  const beam = makeBeam(1.05, 2.05, 0xffc58a);
  beam.mesh.position.copy(HANG).add(new THREE.Vector3(0, -0.82, 0));
  scene.add(beam.mesh);
  const deskBeam = makeBeam(0.42, 0.72, 0xffb36a);
  deskBeam.mesh.position.copy(bulbWorld);
  deskBeam.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), deskSpot.target.position.clone().sub(bulbWorld).normalize());
  scene.add(deskBeam.mesh);
  const dust = makeDust(mobile ? 220 : 520, new THREE.Vector3(HANG.x, 1.1, HANG.z), new THREE.Vector3(2.2, 2.0, 2.0), HANG.clone().add(new THREE.Vector3(0, -1.0, 0)), 0.55);
  scene.add(dust.points);

  // ------------------------------------------------------------ post
  const size = new THREE.Vector2();
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: mobile ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let gtao: GTAOPass | undefined;
  if (!mobile) {
    gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.4, thickness: 1.2, scale: 1.1 });
    gtao.blendIntensity = 0.9;
    composer.addPass(gtao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.5, 0.95);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(gradeShader);
  composer.addPass(grade);

  // ------------------------------------------------------------ state
  const lv = { desk: 0, monitor: 0, arcade: 0, hang: 0, window: 0, tracks: 0 };
  let deskOn = true;
  const applyLights = (time: number) => {
    const flick = (v: number) => (v > 0 && v < 1 ? v * (0.7 + 0.3 * Math.sin(time * 90) ** 2) : v);
    const d = flick(lv.desk);
    deskSpot.intensity = 9 * d;
    deskGlow.intensity = 0.25 * d;
    if (lampLight) {
      lampLight.emissive.set(0xffc08a);
      lampLight.emissiveIntensity = 7 * d;
    }
    deskBeam.mat.uniforms.uOpacity.value = 0.05 * d;
    const h = lv.hang;
    hangSpot.intensity = 16 * h;
    hangUp.intensity = 0.5 * h;
    if (hangGlass) {
      hangGlass.emissive.set(0xffc58a);
      hangGlass.emissiveIntensity = 0.55 * h;
    }
    beam.mat.uniforms.uOpacity.value = 0.045 * h;
    dust.mat.uniforms.uOpacity.value = 0.55 * h;
    monLight.intensity = 3.2 * lv.monitor;
    arcLight.intensity = 5 * lv.arcade;
    marqueeLight.intensity = 0.9 * flick(lv.arcade);
    (arcade.marquee.material as THREE.MeshBasicMaterial).color.setScalar(1.6 * flick(lv.arcade));
    arcade.crtMat.uniforms.uPower.value = lv.arcade;
    winLight.intensity = 2.2 * lv.window;
    shelfSpot.intensity = 7 * lv.tracks;
    boardSpot.intensity = 6 * lv.tracks;
    for (const pl of pictureLights) pl.intensity = 1.6 * lv.tracks;
  };

  // camera rig
  const cam = {
    t: 0,
    cur: 0,
    pos: new THREE.Vector3(...shots[0].pos),
    look: new THREE.Vector3(...shots[0].look),
    fov: shots[0].fov,
    ox: shots[0].ox,
    oy: shots[0].oy,
  };
  const px = { x: 0, y: 0, sx: 0, sy: 0 };
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const shotAt = (t: number) => {
    const i = Math.max(0, Math.min(shots.length - 1, Math.floor(t)));
    const j = Math.min(shots.length - 1, i + 1);
    const f = smoother(Math.max(0, Math.min(1, t - i)));
    const a = shots[i];
    const b = shots[j];
    tmpA.fromArray(a.pos).lerp(tmpB.fromArray(b.pos), f);
    tmpA.y += Math.sin(Math.PI * f) * 0.12;
    const look = new THREE.Vector3().fromArray(a.look).lerp(new THREE.Vector3().fromArray(b.look), f);
    return { pos: tmpA.clone(), look, fov: a.fov + (b.fov - a.fov) * f, ox: a.ox + (b.ox - a.ox) * f, oy: a.oy + (b.oy - a.oy) * f };
  };

  const applyCamera = (dt: number, time: number) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 7);
    cam.cur += (cam.t - cam.cur) * k;
    const s = shotAt(cam.cur);
    cam.pos.lerp(s.pos, reduced ? 1 : Math.min(1, k * 1.6));
    cam.look.lerp(s.look, reduced ? 1 : Math.min(1, k * 1.6));
    cam.fov += (s.fov - cam.fov) * k;
    cam.ox += (s.ox - cam.ox) * k;
    cam.oy += (s.oy - cam.oy) * k;
    px.sx += (px.x - px.sx) * (1 - Math.exp(-dt * 3));
    px.sy += (px.y - px.sy) * (1 - Math.exp(-dt * 3));
    camera.position.copy(cam.pos);
    if (!reduced) {
      // a hand-held drift, and a small lean toward the pointer
      camera.position.x += Math.sin(time * 0.31) * 0.012 + px.sx * 0.06;
      camera.position.y += Math.sin(time * 0.43) * 0.008 + px.sy * 0.035;
    }
    camera.lookAt(cam.look);
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
    const P = camera.projectionMatrix.elements;
    P[8] -= cam.ox * 2;
    P[9] -= cam.oy * 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };

  // hover + pick
  const pointer = new THREE.Vector2(9, 9);
  let hovered: THREE.Object3D | null = null;
  const findPickable = (o: THREE.Object3D | null) => {
    while (o && !o.userData.pick) o = o.parent;
    return o;
  };
  const hitPoint = new THREE.Vector3();
  const sheetUv = (g: THREE.Object3D) => {
    const l = g.worldToLocal(hitPoint.clone());
    return new THREE.Vector2(l.x / PW + 0.5, l.y / PH + 0.5);
  };
  const hoverAt = () => {
    if (pointer.x > 2) return null;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(pickables, true)[0];
    if (hit) hitPoint.copy(hit.point);
    return hit ? findPickable(hit.object) : null;
  };

  // monitor painting
  let reveal = 0;
  let revealTarget = 0;
  let caret = true;
  let lastPaint = -1;
  const paint = () => {
    paintMonitor(monCtx, monCanvas.width, monCanvas.height, reveal, caret, lv.monitor * 1.4);
    monTex.needsUpdate = true;
  };

  // arcade carousel
  let game = 0;
  let gameT = 0;
  let switching = -1;
  const gameColors = [new THREE.Color(0x7a5cff), new THREE.Color(0x30e0d0), new THREE.Color(0x8ea3b3)];

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    renderer.getDrawingBufferSize(size);
    grade.uniforms.uRes.value.set(size.x, size.y);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };
  resize();

  const frustum = new THREE.Frustum();
  const projScreen = new THREE.Matrix4();
  let eqWasOn = false;
  let lastEq = 0;
  const fwd = new THREE.Vector3();
  let degraded = false;
  const slow: number[] = [];
  let running = true;
  let last = performance.now();
  let fade = 0;
  let fadeTarget = 0;
  const timer = new THREE.Timer();
  const frame = () => {
    if (!running) return;
    requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    timer.update();
    const time = timer.getElapsed();

    applyCamera(dt, time);
    applyLights(time);

    // hover effects
    let shadowsDirty = false;
    for (const b of boxes) {
      const target = hovered === b.obj ? 0.1 : 0;
      const prev = b.out;
      b.out += (target - b.out) * (1 - Math.exp(-dt * 10));
      if (Math.abs(prev - b.out) > 1e-4) {
        b.obj.position.z = b.baseZ + b.out;
        shadowsDirty = true;
      }
    }
    for (const c of cards) {
      const target = hovered === c.obj ? 0.025 : 0;
      c.lift += (target - c.lift) * (1 - Math.exp(-dt * 10));
      c.obj.position.z = 0.016 + c.lift;
    }
    if (shadowsDirty || lv.desk % 1 !== 0 || lv.hang % 1 !== 0) renderer.shadowMap.needsUpdate = true;

    // stereo: equaliser, a small pulse on the beat, and sound placed in the room
    if (stereo.playing || eqWasOn) {
      stereo.bands(bands);
      const bass = bands[0];
      boombox.scale.setScalar(0.85 * (1 + bass * 0.012));
      eqGlow.intensity = stereo.playing ? 0.12 + bass * 0.35 : 0;
      if (time - lastEq > 1 / 30) {
        paintEq(stereo.playing, time);
        lastEq = time;
      }
      eqWasOn = stereo.playing;
      camera.getWorldDirection(fwd);
      stereo.place(soundAt, camera.position, fwd);
    }

    // screens
    if (Math.abs(reveal - revealTarget) > 0.001) {
      reveal = reduced ? revealTarget : Math.min(revealTarget, reveal + dt * 0.55);
      paint();
      lastPaint = time;
    } else if (time - lastPaint > 0.55 && lv.monitor > 0 && Math.abs(cam.cur - 1) < 0.5) {
      // the caret only blinks where it can be read: a full repaint is a 2048px upload
      caret = !caret;
      paint();
      lastPaint = time;
    }
    if (lv.monitor > 0 && lv.monitor < 1) paint();

    gameT += dt;
    const u = arcade.crtMat.uniforms;
    u.uTime.value = time;
    if (switching < 0 && gameT > 4.5 && !reduced) {
      switching = 0;
      u.uA.value = gameTex[game];
      u.uB.value = gameTex[(game + 1) % gameTex.length];
    }
    if (switching >= 0) {
      switching += dt;
      const f = Math.min(1, switching / 0.4);
      u.uMix.value = f;
      u.uGlitch.value = Math.sin(Math.PI * f) * 0.9;
      if (f >= 1) {
        game = (game + 1) % gameTex.length;
        u.uA.value = gameTex[game];
        u.uMix.value = 0;
        u.uGlitch.value = 0;
        switching = -1;
        gameT = 0;
      }
    }
    arcLight.color.copy(gameColors[game]);

    if (!reduced) {
      mug.steamMat.uniforms.uTime.value = time;
      dust.mat.uniforms.uTime.value = time;
      city.time.value = time;
    }
    fade += (fadeTarget - fade) * (1 - Math.exp(-dt * (reduced ? 14 : 3)));
    grade.uniforms.uFade.value = fade;
    grade.uniforms.uTime.value = time;
    composer.render(dt);

    // live posters paint after the main pass, so they never consume a pending shadow update
    frustum.setFromProjectionMatrix(projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const p of live) p.update(renderer, frustum, dt, reduced ? 6 : time, hovered === p.group ? sheetUv(p.group) : null, mobile ? 20 : 30);

    // adaptive quality: if the GPU cannot hold ~35 fps, drop AO and resolution once
    if (!degraded && time > 4) {
      slow.push(dt);
      if (slow.length > 90) {
        const avg = slow.reduce((a, b) => a + b, 0) / slow.length;
        slow.length = 0;
        if (avg > 1 / 35) {
          degraded = true;
          if (gtao) gtao.enabled = false;
          renderer.setPixelRatio(1);
          resize();
        }
      }
    }
  };

  // fewer, larger draw calls: merge everything that never moves
  mergeStatic(scene, pickables);
  paint();
  applyLights(0);
  renderer.shadowMap.needsUpdate = true;
  requestAnimationFrame(frame);

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const tweenLevel = (key: keyof typeof lv, to: number, ms: number) =>
    new Promise<void>((res) => {
      const from = lv[key];
      const t0 = performance.now();
      const step = () => {
        const f = Math.min(1, (performance.now() - t0) / ms);
        lv[key] = from + (to - from) * (1 - Math.pow(1 - f, 3));
        renderer.shadowMap.needsUpdate = true;
        if (f < 1) requestAnimationFrame(step);
        else res();
      };
      step();
    });

  return {
    /** Lights come on one by one. Resolves when the room is lit. */
    async lightsOn() {
      fadeTarget = 1;
      if (reduced) {
        (Object.keys(lv) as (keyof typeof lv)[]).forEach((k) => (lv[k] = 1));
        renderer.shadowMap.needsUpdate = true;
        return;
      }
      lv.window = 0.0;
      tweenLevel('window', 1, 1600);
      await wait(500);
      await tweenLevel('desk', 1, 380);
      await wait(260);
      tweenLevel('monitor', 1, 900);
      await wait(420);
      tweenLevel('arcade', 1, 650);
      await wait(380);
      tweenLevel('tracks', 1, 1200);
      await tweenLevel('hang', 1, 1400);
    },
    /** Continuous chapter position: 0 = room, 1 = monitor, ... */
    setChapter(t: number) {
      cam.t = t;
      const near = Math.abs(t - 1) < 0.6;
      if (near && revealTarget === 0) revealTarget = 1;
    },
    /** Reduced motion: dip to black, cut, come back up. */
    async cut(t: number) {
      fadeTarget = 0;
      await wait(140);
      cam.t = cam.cur = t;
      const s = shotAt(t);
      cam.pos.copy(s.pos);
      cam.look.copy(s.look);
      if (Math.abs(t - 1) < 0.6) revealTarget = 1;
      fadeTarget = 1;
    },
    setPointer(nx: number, ny: number) {
      pointer.set(nx, ny);
      px.x = nx;
      px.y = ny;
      const h = hoverAt();
      if (h !== hovered) {
        hovered = h;
        renderer.shadowMap.needsUpdate = true;
      }
      return hovered ? (hovered.userData.label as string) : null;
    },
    /** What kind of thing is under the pointer, if anything. */
    hoveredKind() {
      return hovered ? (hovered.userData.pick as Pick).kind : null;
    },
    clearPointer() {
      pointer.set(9, 9);
      hovered = null;
    },
    /** Pull a project's box off the shelf from the list beside it. */
    focusProject(name: string | null) {
      hovered = name ? (boxes.find((b) => b.name === name)?.obj ?? null) : null;
    },
    pick(): Pick | null {
      const h = hoverAt();
      if (h?.userData.live) (h.userData.live as LivePoster).pulse(sheetUv(h));
      return h ? (h.userData.pick as Pick) : null;
    },
    /** Start or stop the stereo; returns whether it is now playing. */
    async toggleStereo() {
      if (stereo.playing) stereo.stop();
      else await stereo.play();
      boombox.userData.label = stereo.playing ? 'Stop the stereo' : 'Play the stereo';
      if (!stereo.playing) setTimeout(() => paintEq(false, 0), 300);
      return stereo.playing;
    },
    toggleLamp() {
      deskOn = !deskOn;
      tweenLevel('desk', deskOn ? 1 : 0, deskOn ? 300 : 180);
    },
    resize,
    setRunning(on: boolean) {
      if (on && !running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
      } else if (!on) running = false;
    },
  };
}

export type Room = Awaited<ReturnType<typeof createRoom>>;
