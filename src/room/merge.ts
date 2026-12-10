// Draw-call reduction: meshes that never move and share a material are merged into one.
// Each pickable object is merged within itself, so raycasting still finds it and it can
// still move as a whole (boxes slide out, cards lift).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const mergeable = (o: THREE.Object3D): o is THREE.Mesh => {
  const m = o as THREE.Mesh;
  if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || (m as THREE.SkinnedMesh).isSkinnedMesh) return false;
  if (Array.isArray(m.material)) return false;
  const mat = m.material as THREE.Material;
  if (mat.transparent || (mat as THREE.ShaderMaterial).isShaderMaterial) return false;
  if (!m.visible || m.userData.keep) return false;
  return true;
};

function signature(g: THREE.BufferGeometry) {
  return Object.keys(g.attributes).sort().join(',') + (g.index ? '|i' : '|n') + '|' + Object.keys(g.morphAttributes).length;
}

/**
 * Merge static meshes under `root`. Subtrees for which `stop` returns true are skipped
 * (they are merged separately). Geometry is baked into `root`'s local space.
 */
function mergeUnder(root: THREE.Object3D, stop: (o: THREE.Object3D) => boolean) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map<string, THREE.Mesh[]>();
  const walk = (o: THREE.Object3D) => {
    for (const c of o.children) {
      if (c !== root && stop(c)) continue;
      if (mergeable(c)) {
        const key = `${(c.material as THREE.Material).uuid}|${c.castShadow}|${c.receiveShadow}|${signature(c.geometry)}`;
        (groups.get(key) ?? groups.set(key, []).get(key)!).push(c);
      }
      walk(c);
    }
  };
  walk(root);
  let saved = 0;
  for (const meshes of groups.values()) {
    if (meshes.length < 2) continue;
    const geos = meshes.map((m) => {
      const g = m.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'uv1', 'tangent', 'color'].includes(k)) g.deleteAttribute(k);
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      return g;
    });
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const first = meshes[0];
    const out = new THREE.Mesh(merged, first.material);
    out.castShadow = first.castShadow;
    out.receiveShadow = first.receiveShadow;
    out.name = `merged:${(first.material as THREE.Material).name || 'material'}`;
    root.add(out);
    for (const m of meshes) {
      m.removeFromParent();
      // keep children (e.g. a transparent part parented to a merged mesh)
      for (const c of [...m.children]) root.attach(c);
    }
    saved += meshes.length - 1;
  }
  return saved;
}

/** Merge the static scene, and each pickable object within itself. Returns draw calls saved. */
export function mergeStatic(scene: THREE.Scene, pickables: THREE.Object3D[]) {
  const isPick = new Set(pickables);
  let saved = mergeUnder(scene, (o) => isPick.has(o) || !!o.userData.dynamic);
  for (const p of pickables) saved += mergeUnder(p, (o) => o !== p && (isPick.has(o) || !!o.userData.dynamic));
  return saved;
}
