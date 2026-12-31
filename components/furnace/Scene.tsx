"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { startTransition, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { assemble, Furnace, PIVOT, swing, type Kit, type Pose } from "./Furnace";
import { HINGE } from "./parts";
import { requestKit } from "./requestKit";

export type Goal = {
  yaw: number; pitch: number; door: number; load: number; sway: boolean; snap: boolean;
  /** Still pictures are drawn with extra room round the edge: [across, down]. */
  pad?: [number, number];
  /** Written back: the width and height being framed. */
  frame?: [number, number];
};

/** The soft studio light comes baked in the kit (see app/furnace/bake). These two add the crisp shadows. */
function Lamps({ light }: { light: boolean }) {
  return (
    <>
      {/* A spotlight, not a sun: its soft edge shades the big flat faces from bright to dark. */}
      <spotLight
        castShadow position={[4.2, 10.5, 12]} angle={0.4} penumbra={1} decay={0} intensity={3.1} color="#fffdf8"
        shadow-mapSize={light ? [1024, 1024] : [2048, 2048]} shadow-radius={light ? 2 : 4} shadow-normalBias={0.03} shadow-bias={-0.0003}
        shadow-camera-near={6} shadow-camera-far={30}
      />
      <directionalLight position={[-7, 3, 4]} intensity={0.5} color="#eef4ff" />
    </>
  );
}

/** Frames what is really there: the body, the hinge, and the door wherever it has swung to. */
function framing(yaw: number, door: number, load: number) {
  const open = swing(door), cos = Math.cos(yaw), sin = Math.sin(yaw);
  const reach = (l: number): [number, number] => [HINGE[0] + l * Math.cos(open), HINGE[2] - PIVOT + l * Math.sin(open)];
  let left = Infinity, right = -Infinity;
  for (const [x, z] of [[-3.35, 2], [2.32, 1.45], [2.15, -2.7], [-2.15, -2.7], reach(1.2), reach(4.7), [0, 1.45 + load * 2.75]]) {
    const across = (x * cos + z * sin) * (1 + (z * cos - x * sin) / 20);
    left = Math.min(left, across);
    right = Math.max(right, across);
  }
  return { width: Math.max(7, right - left + 0.5), height: 7.5 + Math.min(1, open) * 0.5, middle: (left + right) / 2 };
}

const FOV = 24;
const SPAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 2;

/** Moves the pose towards the goal and keeps the whole machine in frame at any canvas shape. */
function Director({ goal, pose, moving }: { goal: RefObject<Goal>; pose: RefObject<Pose>; moving: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const view = useRef({ pitch: goal.current.pitch, sway: 0, pace: 0, drawn: "" });

  useFrame(({ size }, raw) => {
    const g = goal.current, p = pose.current, v = view.current;
    const dt = Math.min(raw, 0.05);
    const follow = (a: number, b: number, speed: number) => (g.snap ? b : THREE.MathUtils.damp(a, b, speed, dt));
    const towards = (a: number, b: number, seconds: number) => (g.snap ? b : a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt / seconds));
    // A slow turn from side to side. It eases in from rest, so the first 3D frame is the still picture.
    if (g.sway && !g.snap && moving) {
      v.pace = Math.min(1, v.pace + dt / 2);
      v.sway += dt * 0.16;
      g.yaw += Math.cos(v.sway) * dt * 0.1 * v.pace * v.pace;
    }
    p.yaw = follow(p.yaw, g.yaw, 5);
    if (moving || g.snap) {
      p.door = towards(p.door, g.door, 3.6);
      p.load = towards(p.load, g.load, 2.6);
    }
    v.pitch = follow(v.pitch, g.pitch, 5);

    // Shadows only change when the furnace does.
    const now = `${p.yaw.toFixed(4)} ${p.door} ${p.load}`;
    if (now !== v.drawn) { v.drawn = now; gl.shadowMap.needsUpdate = true; }

    const { width, height, middle } = framing(p.yaw, p.door, p.load);
    g.frame = [width, height];
    let distance = Math.max(height, width / (size.width / size.height)) / SPAN + 1.2;
    if (g.pad) {
      distance = height / SPAN + 1.2;
      camera.fov = THREE.MathUtils.radToDeg(Math.atan((SPAN / 2) * g.pad[1])) * 2;
      camera.updateProjectionMatrix();
    }
    camera.position.set(middle, -0.6 + Math.sin(v.pitch) * distance, Math.cos(v.pitch) * distance);
    camera.lookAt(middle, -0.6, 0);
  });
  return null;
}

/** Light and colour for as long as the furnace is on the page. */
function Studio({ kit }: { kit: Kit }) {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    // Neutral keeps the real paint colours; the usual film curve turns yellow into mustard.
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 0.86;
    gl.shadowMap.autoUpdate = false;
    scene.environment = kit.light;
    return () => { scene.environment = null; };
  }, [gl, scene, kit]);
  return null;
}

const pause = () => new Promise<void>((r) => setTimeout(r));

/**
 * Gets everything onto the graphics chip before the first picture, in steps short enough not to be felt:
 * textures one by one, then all materials in the background, then the parts a few at a time.
 */
function Warm({ kit, advance, onWarm }: { kit: Kit; advance: () => void; onWarm: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    const meshes: THREE.Object3D[] = [];
    scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o); });
    (async () => {
      for (const t of kit.textures) { await pause(); if (!alive) return; gl.initTexture(t); }
      await pause();
      if (!alive) return;
      await gl.compileAsync(scene, camera);
      meshes.forEach((m) => { m.visible = false; });
      for (let i = 0; i < meshes.length && alive; i += 6) {
        meshes.slice(i, i + 6).forEach((m) => { m.visible = true; });
        gl.shadowMap.needsUpdate = true;
        gl.render(scene, camera);
        await pause();
      }
      meshes.forEach((m) => { m.visible = true; });
      if (alive) { advance(); onWarm(); }
    })();
    return () => { alive = false; meshes.forEach((m) => { m.visible = true; }); };
  }, [gl, scene, camera, kit, advance, onWarm]);
  return null;
}

/** Drops the sharpness one step if this device cannot keep up. It never climbs back, so it never flickers. */
function Pace({ onSlow }: { onSlow: () => void }) {
  const t = useRef({ time: 0, frames: 0 });
  useFrame((_, dt) => {
    if (dt > 0.25) return; // Tab was hidden or something else blocked the page.
    t.current.time += dt;
    t.current.frames++;
    if (t.current.time < 1.5) return;
    if (t.current.frames / t.current.time < 38) onSlow();
    t.current = { time: 0, frames: 0 };
  });
  return null;
}

type SceneProps = { goal: RefObject<Goal>; light: boolean; running: boolean; moving: boolean; onReady: () => void; onLost: () => void };

export default function Scene({ goal, light, running, moving, onReady, onLost }: SceneProps) {
  const pose = useRef<Pose>({ yaw: goal.current.yaw, door: goal.current.snap ? goal.current.door : 0, load: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [kit, setKit] = useState<Kit>();
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, light ? 1.75 : 1.5));

  useEffect(() => {
    let alive = true;
    let made: Kit | undefined;
    requestKit(light).then(assemble).then((k) => {
      if (!alive) return k.dispose();
      made = k;
      startTransition(() => setKit(k));
    }).catch(onLost);
    return () => { alive = false; made?.dispose(); };
  }, [light, onLost]);

  useEffect(() => {
    const el = canvas.current;
    el?.addEventListener("webglcontextlost", onLost);
    return () => el?.removeEventListener("webglcontextlost", onLost);
  }, [onLost]);

  return (
    <Canvas
      ref={canvas}
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={warm && running ? "always" : "never"}
      dpr={dpr}
      camera={{ fov: FOV, near: 1, far: 80, position: [0, 1, 18] }}
      gl={async (props) => {
        try {
          const gl = new THREE.WebGLRenderer({ ...props, antialias: true, alpha: true, powerPreference: "high-performance" });
          // Checking each material makes the browser wait for it. Only worth it while developing.
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          return gl;
        } catch {
          onLost(); // No 3D on this device: the still image stays.
          return new Promise<THREE.WebGLRenderer>(() => {});
        }
      }}
      aria-hidden
    >
      <Lamps light={light} />
      <Director goal={goal} pose={pose} moving={moving} />
      {kit && <Studio kit={kit} />}
      {kit && <Furnace pose={pose} kit={kit} />}
      {kit && !warm && <Begin kit={kit} onWarm={() => { setWarm(true); onReady(); }} />}
      {moving && <Pace onSlow={() => setDpr((d) => Math.max(0.85, Math.round(d * 80) / 100))} />}
    </Canvas>
  );
}

/** Joins the warm-up to one real frame, so the canvas already shows the right picture when it fades in. */
function Begin({ kit, onWarm }: { kit: Kit; onWarm: () => void }) {
  const advance = useThree((s) => s.advance);
  const done = useRef(onWarm);
  const [step] = useState(() => () => advance(performance.now()));
  const [finish] = useState(() => () => done.current());
  return <Warm kit={kit} advance={step} onWarm={finish} />;
}
