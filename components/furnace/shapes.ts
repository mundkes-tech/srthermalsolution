import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
const v = (p: V3) => new THREE.Vector3(...p);

/** Joins every piece that shares a material, so a whole assembly is only a few draw calls. */
export class Assembly<M extends string> {
  private pieces = new Map<M, THREE.BufferGeometry[]>();
  /** Materials that keep the shape's own uv, for example the braid on a hose. */
  constructor(private own: M[] = []) {}
  private projected(material: M) { return !this.own.includes(material); }

  add(material: M, geometry: THREE.BufferGeometry, position: V3 = [0, 0, 0], rotation: V3 = [0, 0, 0]) {
    // Move the shape while its corners are still shared: that is up to six times less work.
    if (position.some(Boolean) || rotation.some(Boolean))
      geometry.applyMatrix4(new THREE.Matrix4().compose(v(position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(1, 1, 1)));
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
    g.clearGroups();
    if (this.projected(material)) boxUv(g);
    const list = this.pieces.get(material);
    if (list) list.push(g);
    else this.pieces.set(material, [g]);
    return this;
  }

  build() {
    return [...this.pieces].map(([material, list]) => {
      const geometry = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      return { material, geometry };
    });
  }
}
export type Built<M extends string> = ReturnType<Assembly<M>["build"]>;

export const box = (w: number, h: number, d: number, bevel = 0.018, segments = 3) =>
  new RoundedBoxGeometry(w, h, d, segments, Math.min(bevel, w / 2.01, h / 2.01, d / 2.01));

/** Extrudes with a bevel that stays inside the outline. Flat faces stay flat, curves stay smooth. */
export function extrude(shape: THREE.Shape, depth: number, bevel = 0.02, curveSegments = 24) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments,
  });
  g.translate(0, 0, bevel);
  return toCreasedNormals(g, 0.3);
}

export const polygon = (points: [number, number][]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

export function sector(r0: number, r1: number, a0: number, a1: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, a0, a1, false);
  s.absarc(0, 0, r0, a1, a0, true);
  s.closePath();
  return s;
}

/**
 * Turns a [radius, z, fillet] outline round the z axis. List the outline so the solid is on the left
 * (outside going forward, then in across the front). Extra points hold the flats flat next to each fillet.
 */
export function turned(outline: [number, number, number?][], segments = 96, closed = true) {
  const n = outline.length;
  const pts: THREE.Vector2[] = [];
  const at = (i: number) => new THREE.Vector2(outline[(i + n) % n][0], outline[(i + n) % n][1]);
  for (let i = 0; i < n; i++) {
    const p = at(i);
    const r = outline[i][2] ?? 0;
    if (r <= 0 || (!closed && (i === 0 || i === n - 1))) { pts.push(p); continue; }
    const toA = at(i - 1).sub(p);
    const toB = at(i + 1).sub(p);
    const cut = Math.min(r, toA.length() * 0.45, toB.length() * 0.45);
    toA.normalize();
    toB.normalize();
    const a = p.clone().addScaledVector(toA, cut);
    const b = p.clone().addScaledVector(toB, cut);
    pts.push(a.clone().addScaledVector(toA, cut * 0.08));
    const steps = cut < 0.025 ? 2 : 4; // Small edges are a pixel or two wide. Two steps already look round.
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      pts.push(new THREE.Vector2(
        (1 - t) ** 2 * a.x + 2 * t * (1 - t) * p.x + t * t * b.x,
        (1 - t) ** 2 * a.y + 2 * t * (1 - t) * p.y + t * t * b.y,
      ));
    }
    pts.push(b.clone().addScaledVector(toB, cut * 0.08));
  }
  if (closed) pts.push(pts[0].clone());
  const g = new THREE.LatheGeometry(pts, segments);
  g.rotateX(Math.PI / 2);
  // Paint grain is sized in metres, not stretched to the part.
  const radius = Math.max(...outline.map((o) => o[0]));
  scaleUv(g, radius * 6, 2);
  return g;
}

/** Lays texture on from the side each triangle faces, so grain is the same size everywhere and never smears. */
function boxUv(g: THREE.BufferGeometry) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    c.fromBufferAttribute(p, i + 2).sub(a);
    b.cross(c);
    const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z);
    for (let k = i; k < i + 3; k++) {
      uv[k * 2] = z >= x || y >= x ? p.getX(k) : p.getZ(k);
      uv[k * 2 + 1] = z >= x && z >= y ? p.getY(k) : x >= y ? p.getY(k) : p.getZ(k);
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function scaleUv(g: THREE.BufferGeometry, u: number, w: number) {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * w);
  return g;
}

/** A round bar or disc along z with softened ends. Starts at z = 0. */
export const rod = (radius: number, length: number, segments = 24, bevel = 0.012) =>
  turned([[0, 0], [radius, 0, bevel], [radius, length, bevel], [0, length]], segments, false);

/** Hexagon nut or bolt head along z, with the chamfered crown a real one has. */
export function hex(radius: number, height: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    if (i) s.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    else s.moveTo(radius, 0);
  }
  s.closePath();
  return extrude(s, height, radius * 0.12, 6);
}

/** Pipe through points, with a real bend radius at each corner. */
export function pipe(points: V3[], radius: number, bend: number, segments = 110, sides = 14) {
  const p = points.map(v);
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i].clone().add(p[i - 1].clone().sub(p[i]).clampLength(0, Math.min(bend, p[i].distanceTo(p[i - 1]) * 0.49)));
    const b = p[i].clone().add(p[i + 1].clone().sub(p[i]).clampLength(0, Math.min(bend, p[i].distanceTo(p[i + 1]) * 0.49)));
    path.add(new THREE.LineCurve3(from, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p[i], b));
    from = b;
  }
  path.add(new THREE.LineCurve3(from, p[p.length - 1]));
  return scaleUv(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, segments, radius, sides), 10, 1);
}

export const hose = (points: V3[], radius: number, segments = 72, sides = 14) =>
  scaleUv(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v), false, "centripetal"), segments, radius, sides), 40, 3);

/** Spur gear lying flat: axis along y, centred on its own height. The hub stands proud of the teeth. */
export function gear(teeth: number, outer: number, bore: number, height: number, light: boolean) {
  const root = outer * 0.83;
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const at = (r: number, a: number) => [Math.cos(a) * r, Math.sin(a) * r] as const;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    if (i) s.lineTo(...at(root, a));
    else s.moveTo(...at(root, a));
    s.lineTo(...at(root, a + step * 0.26));
    s.lineTo(...at(root * 0.45 + outer * 0.55, a + step * 0.39));
    s.lineTo(...at(outer, a + step * 0.52));
    s.lineTo(...at(outer, a + step * 0.74));
    s.lineTo(...at(root * 0.45 + outer * 0.55, a + step * 0.87));
  }
  s.closePath();
  const hub = outer * 0.6;
  const hole = new THREE.Path();
  hole.absarc(0, 0, hub - 0.01, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const face = height * 0.8;
  const rim = new THREE.ExtrudeGeometry(s, {
    depth: face - 0.028, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.014, bevelOffset: -0.01, bevelSegments: 1, curveSegments: light ? 12 : 24,
  });
  rim.translate(0, 0, 0.014 - face / 2);
  const h = height / 2;
  const boss = turned([[bore, -h, 0.012], [hub, -h, 0.012], [hub, h, 0.012], [bore, h, 0.012]], light ? 20 : 36);
  const solid = new Assembly<"steel">().add("steel", toCreasedNormals(rim, 0.3)).add("steel", boss);
  return solid.build()[0].geometry.rotateX(-Math.PI / 2);
}
