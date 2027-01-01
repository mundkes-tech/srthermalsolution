"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { buildMaterials, mouthShade, plateTexture, shadeTexture } from "./materials";
import { CABINET, CLAMP_ANGLES, CLAMP_RADIUS, FLOOR, HINGE, type Paint } from "./parts";
import { APART, CABINET_SPOT, eased, PIVOT, swing, type Pose } from "./pose";
import type { Built } from "./shapes";
import type { Packed } from "./model.worker";
import type { KitData } from "./requestKit";

const smooth = eased;

/** Part of a picture: from the left, from the top, width and height, all 0 to 1. The picture is stored upside down. */
function patch(width: number, height: number, [l, t, w, h]: [number, number, number, number]) {
  const g = new THREE.PlaneGeometry(width, height);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, l + uv.getX(i) * w, 1 - t - h + uv.getY(i) * h);
  return g;
}

/** A slanted reflection on the cabinet's window. */
function sheen(width: number, height: number) {
  const g = new THREE.PlaneGeometry(width, height, 24, 1);
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 4).fill(1);
  for (let i = 0; i < p.count; i++) {
    const k = p.getX(i) / width + 0.5;
    c[i * 4 + 3] = 0.05 + 0.13 * Math.exp(-(((k - 0.26) / 0.1) ** 2)) + 0.07 * Math.exp(-(((k - 0.5) / 0.05) ** 2));
    p.setX(i, p.getX(i) * 0.94 + p.getY(i) * 0.05);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 4));
  return g;
}

function Parts({ built, materials, shadow = true }: { built: Built<Paint>; materials: Record<Paint, THREE.Material>; shadow?: boolean }) {
  return built.map(({ material, geometry }) => (
    <mesh key={material} geometry={geometry} material={materials[material]} castShadow={shadow} receiveShadow />
  ));
}

/** Six faces, each with one sharp level and several blurred ones: what three.js would otherwise compute on every visit. */
function studioLight({ size, levels, data }: KitData["light"]) {
  let at = 0;
  const faces = Array.from({ length: 6 }, () => ({
    width: size, height: size,
    mipmaps: Array.from({ length: levels }, (_, level) => {
      const width = size >> level;
      const start = at;
      at += width * width * 4;
      return { width, height: width, data: data.subarray(start, at) };
    }),
  }));
  // The "compressed" class is the one that accepts finished levels. The pixels themselves are ordinary half floats.
  const t = new THREE.CompressedCubeTexture(faces as never, THREE.RGBAFormat as never, THREE.HalfFloatType);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.needsUpdate = true;
  return Object.assign(t, { isPMREMTexture: true });
}

const unpack = (p: Packed) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p.position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(p.normal, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(p.uv, 2));
  return g;
};

const pause = () => new Promise<void>((r) => setTimeout(r));

/** Turns the worker's numbers into things the graphics chip can draw, a little at a time. */
export async function assemble(data: KitData) {
  const parts = {
    ...(Object.fromEntries(Object.entries(data.parts).map(([k, list]) => [k, list.map((x) => ({ material: x.material, geometry: unpack(x) }))])) as Record<keyof KitData["parts"], Built<Paint>>),
    gears: data.gears,
    gear: unpack(data.gear),
  };
  await pause();
  const paint = buildMaterials(data.surfaces);
  const art = { plate: plateTexture(data.plate), shade: shadeTexture(data.shades.floor), door: shadeTexture(data.shades.door), mouth: mouthShade(),
    cabinet: plateTexture(data.cabinet), sign: patch(1.46, 0.38, [0, 0, 1, 280 / 1100]),
    panel: patch(CABINET.window[2], CABINET.window[3], [0, 280 / 1100, 1, 820 / 1100]), sheen: sheen(CABINET.window[2], CABINET.window[3]),
  };
  await pause();
  const light = studioLight(data.light);
  const textures = [light, ...paint.textures, art.plate, art.cabinet, art.shade, art.door];
  const dispose = () => {
    Object.values(parts).forEach((p) => {
      if (p instanceof THREE.BufferGeometry) p.dispose();
      else p.forEach((x) => "geometry" in x && x.geometry.dispose());
    });
    paint.dispose();
    light.dispose();
    Object.values(art).forEach((a) => a.dispose());
  };
  return { parts, paint, art, light, textures, dispose };
}
export type Kit = Awaited<ReturnType<typeof assemble>>;

export function Furnace({ pose, kit: { parts, paint, art } }: { pose: RefObject<Pose>; kit: Kit }) {
  const invalidate = useThree((s) => s.invalidate);

  const root = useRef<THREE.Group>(null);
  const door = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const gears = useRef<THREE.InstancedMesh>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const front = useRef<THREE.Group>(null);
  const chamber = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.MeshBasicMaterial>(null);
  const cabinet = useRef<THREE.Group>(null);
  const clamps = useRef<(THREE.Group | null)[]>([]);
  const wheels = useRef<(THREE.Group | null)[]>([]);

  useEffect(() => {
    const m = new THREE.Object3D();
    parts.gears.forEach((g, i) => {
      m.position.set(...g.position);
      m.rotation.y = g.turn;
      m.updateMatrix();
      gears.current!.setMatrixAt(i, m.matrix);
    });
    gears.current!.instanceMatrix.needsUpdate = true;
    gears.current!.computeBoundingSphere();
    invalidate();
  }, [parts, invalidate]);

  useFrame(() => {
    const p = pose.current;
    if (!root.current || !door.current || !load.current) return;
    root.current.rotation.y = p.yaw;
    // First the handwheels unscrew and drop clear, then the door swings.
    const undo = smooth(p.door / 0.34);
    door.current.rotation.y = -swing(p.door, p.wide);
    clamps.current.forEach((c) => { if (c) c.rotation.y = smooth((p.door - 0.12) / 0.26) * 1.25; });
    wheels.current.forEach((w) => { if (w) { w.rotation.z = undo * 5; w.position.z = undo * 0.05; } });
    // The exploded view slides each group forward along the furnace's own length.
    const e = smooth(p.explode), far = e * p.spread;
    load.current.position.z = smooth(p.load) * 2.75 * (1 - e) + APART.load * far;
    front.current!.position.z = APART.ring * far;
    chamber.current!.position.z = APART.chamber * far;
    hinge.current!.position.z = HINGE[2] + APART.door * far;
    mouth.current!.opacity = 1 - Math.min(1, e * 4);
    // The cabinet waits out of the picture and comes in as the camera moves over to it.
    const c = smooth(p.controls);
    cabinet.current!.visible = c > 0.001;
    cabinet.current!.position.x = CABINET_SPOT[0] + (1 - c) * 9;
    // Neutral white, never orange. It only comes on as the door lets you see in.
    if (lamp.current) lamp.current.intensity = smooth((p.door - 0.2) / 0.5) * 9;
    // Inside the chamber the studio lights are mostly hidden; outside, the gears catch them fully.
    paint.gears.envMapIntensity = 0.5 + Math.max(e, smooth(p.load)) * 0.5;
    paint.all.tray.envMapIntensity = 0.35 + Math.max(e, smooth(p.load)) * 0.65;
    paint.all.retort.envMapIntensity = 0.16;
  });

  return (
    <>
    <group ref={cabinet} position={CABINET_SPOT} rotation-y={-0.42}>
      <Parts built={parts.cabinet} materials={paint.all} />
      <mesh geometry={art.sign} position={[CABINET.window[0], CABINET.sign, CABINET.depth / 2 + 0.0615]}>
        <meshStandardMaterial map={art.cabinet} roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh geometry={art.panel} position={[CABINET.window[0], CABINET.window[1], CABINET.depth / 2 - 0.045]} receiveShadow>
        <meshStandardMaterial map={art.cabinet} roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh geometry={art.sheen} position={[CABINET.window[0], CABINET.window[1], CABINET.depth / 2 + 0.03]}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR + 0.004, 0]} renderOrder={-1}>
        <planeGeometry args={[4.6, 4.2]} />
        <meshBasicMaterial map={art.shade} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    <group ref={root}>
      <group position={[0, 0, -PIVOT]}>
        <Parts built={parts.body} materials={paint.all} />
        <group ref={chamber}><Parts built={parts.chamber} materials={paint.all} shadow={false} /></group>
        <Parts built={parts.frame} materials={paint.all} />

        <group ref={load}>
          <Parts built={parts.tray} materials={paint.all} />
          <instancedMesh ref={gears} args={[parts.gear, paint.gears, parts.gears.length]} castShadow receiveShadow />
        </group>
        <pointLight ref={lamp} position={[0, 0.86, 0.1]} color="#f5f8ff" intensity={0} distance={5} decay={1.6} />

        <group ref={front}>
        <Parts built={parts.ring} materials={paint.all} />
        <mesh geometry={art.mouth} position-z={0.003}>
          <meshBasicMaterial ref={mouth} vertexColors transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <Parts built={parts.post} materials={paint.all} />
        {CLAMP_ANGLES.map((a, i) => (
          <group key={a} position={[Math.cos(a) * CLAMP_RADIUS, Math.sin(a) * CLAMP_RADIUS, 0]} rotation-z={a}>
            <Parts built={parts.yoke} materials={paint.all} />
            <group ref={(g) => { clamps.current[i] = g; }} position={[0, 0, 0.05]}>
              <Parts built={parts.clamp} materials={paint.all} />
              <group ref={(g) => { wheels.current[i] = g; }}><Parts built={parts.wheel} materials={paint.all} /></group>
            </group>
          </group>
        ))}
        </group>

        <group ref={hinge} position={HINGE}>
          <group ref={door}>
            <group position={[-HINGE[0], -HINGE[1], -HINGE[2]]}>
              <Parts built={parts.door} materials={paint.all} />
              <mesh position={[-1.28, -0.19, 0.9385]}>
                <planeGeometry args={[1.66, 0.41]} />
                <meshStandardMaterial map={art.plate} roughness={0.45} metalness={0.1} />
              </mesh>
              <mesh rotation-x={-Math.PI / 2} position={[-0.35, FLOOR + 0.006, 0.4]} renderOrder={-1}>
                <planeGeometry args={[5.4, 2.7]} />
                <meshBasicMaterial map={art.door} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR + 0.004, -0.3]} renderOrder={-1}>
        <planeGeometry args={[11, 11]} />
        <meshBasicMaterial map={art.shade} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    </>
  );
}
