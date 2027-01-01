"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { startTransition, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import * as THREE from "three";
import { assemble, Furnace, type Kit } from "./Furnace";
import { CABINET_SPOT, eased, framing, LABELS, rest, turnedBy, type Goal, type Pose } from "./pose";
import { requestKit } from "./requestKit";

/** The soft studio light comes baked in the kit (made with the tool in app/furnace/bake, see commit 680df6e). These two add the crisp shadows. */
function Lamps({ light, pose }: { light: boolean; pose: RefObject<Pose> }) {
  const rig = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const [target] = useState(() => new THREE.Object3D());
  useFrame(({ size }) => {
    // The light follows the camera to the cabinet and opens up for the exploded view.
    const p = pose.current, e = eased(p.explode), c = eased(p.controls);
    const frame = framing(p, 0, size.width / size.height);
    rig.current!.position.set(frame.x * e + CABINET_SPOT[0] * 0.75 * c * (1 - e), 0, frame.z * e);
    spot.current!.angle = 0.4 + 0.2 * e;
  });
  return (
    <group ref={rig}>
      {/* A spotlight, not a sun: its soft edge shades the big flat faces from bright to dark. */}
      <spotLight
        ref={spot} target={target}
        castShadow position={[4.2, 10.5, 12]} angle={0.4} penumbra={1} decay={0} intensity={3.1} color="#fffdf8"
        shadow-mapSize={light ? [1024, 1024] : [2048, 2048]} shadow-radius={light ? 2 : 4} shadow-normalBias={0.03} shadow-bias={-0.0003}
        shadow-camera-near={6} shadow-camera-far={30}
      />
      <primitive object={target} />
      <directionalLight position={[-7, 3, 4]} intensity={0.5} color="#eef4ff" />
    </group>
  );
}

const FOV = 24;
const SPAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 2;

type DirectorProps = { goal: RefObject<Goal>; pose: RefObject<Pose>; moving: boolean; labels?: RefObject<(HTMLElement | null)[]> };

/** Moves the pose towards the goal and keeps the whole machine in frame at any canvas shape. */
function Director({ goal, pose, moving, labels }: DirectorProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const view = useRef({ pitch: goal.current.pitch, sway: 0, pace: 0, drawn: "", spot: new THREE.Vector3() });

  useFrame(({ size }, raw) => {
    const g = goal.current, p = pose.current, v = view.current;
    const dt = Math.min(raw, 0.05);
    const now = g.snap || g.jump;
    const follow = (a: number, b: number, speed: number) => (now || Math.abs(a - b) < 1e-5 ? b : THREE.MathUtils.damp(a, b, speed, dt));
    const towards = (a: number, b: number, seconds: number) =>
      now ? b : g.scrub ? follow(a, b, 9) : a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt / seconds);
    // A slow turn from side to side. It eases in from rest, so the first 3D frame is the still picture.
    if (g.sway && !g.snap && moving) {
      v.pace = Math.min(1, v.pace + dt / 2);
      v.sway += dt * 0.45 * v.pace;
    }
    // Four degrees to either side, two with the door open: the open door reaches far out and would come near the text.
    // Pausing holds the angle it has reached.
    const aside = g.sway === undefined ? 0 : Math.sin(v.sway) * (0.07 - 0.035 * eased(p.door));
    p.yaw = follow(p.yaw, g.yaw + aside, g.scrub ? 9 : v.pace < 1 || g.sway === false ? 5 : 3);
    if (moving || now) {
      p.door = towards(p.door, g.door, 3.6);
      p.load = towards(p.load, g.load, 2.6);
      p.controls = towards(p.controls, g.controls, 2);
      p.explode = towards(p.explode, g.explode, 2);
    }
    p.spread = g.spread;
    p.wide = g.wide;
    p.steady = g.steady;
    v.pitch = follow(v.pitch, g.pitch, g.scrub ? 9 : 5);
    g.jump = false;

    // Shadows only change when the furnace does.
    const drawn = `${p.yaw.toFixed(4)} ${p.door} ${p.load} ${p.controls} ${p.explode} ${size.width}`;
    if (drawn !== v.drawn) { v.drawn = drawn; gl.shadowMap.needsUpdate = true; }

    const { width, height, x, y, z } = framing(p, v.pitch, size.width / size.height);
    g.frame = [width, height];
    let distance = Math.max(height, width / (size.width / size.height)) / SPAN + 1.2;
    let fov = FOV;
    if (g.pad) {
      distance = height / SPAN + 1.2;
      fov = THREE.MathUtils.radToDeg(Math.atan((SPAN / 2) * g.pad[1])) * 2;
    }
    if (fov !== camera.fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.position.set(x, y + Math.sin(v.pitch) * distance, z + Math.cos(v.pitch) * distance);
    camera.lookAt(x, y, z);

    // Words on the page follow their part.
    if (!p.explode || !(labels || g.pad)) return;
    camera.updateMatrixWorld();
    const e = eased(p.explode) * p.spread;
    const spots = LABELS.map(({ at, moves }): [number, number] => {
      v.spot.set(...turnedBy(p.yaw, [at[0], at[1], at[2] + moves * e])).project(camera);
      return [(v.spot.x + 1) / 2, (1 - v.spot.y) / 2];
    });
    if (g.pad) g.spots = spots;
    labels?.current.forEach((el, i) => {
      if (el) el.style.transform = `translate(${(spots[i][0] * size.width).toFixed(1)}px, ${(spots[i][1] * size.height).toFixed(1)}px)`;
    });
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

/**
 * Notices in the same frame that the 3D has stopped. The browser empties the canvas first and reports it
 * later, so waiting for its message would show an empty space for a moment.
 */
function Watch({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const context = gl.getContext();
    let id = requestAnimationFrame(function look() {
      if (context.isContextLost()) flushSync(onLost);
      else id = requestAnimationFrame(look);
    });
    const told = () => { cancelAnimationFrame(id); onLost(); };
    gl.domElement.addEventListener("webglcontextlost", told);
    return () => { cancelAnimationFrame(id); gl.domElement.removeEventListener("webglcontextlost", told); };
  }, [gl, onLost]);
  return null;
}

type SceneProps = { labels?: RefObject<(HTMLElement | null)[]>; goal: RefObject<Goal>; light: boolean; running: boolean; moving: boolean; onReady: () => void; onLost: () => void };

export default function Scene({ labels, goal, light, running, moving, onReady, onLost }: SceneProps) {
  const pose = useRef<Pose>({ ...rest, yaw: goal.current.yaw });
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

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={warm && running ? "always" : "never"}
      dpr={dpr}
      resize={{ scroll: false, debounce: 0 }}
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
      <Watch onLost={onLost} />
      <Director goal={goal} pose={pose} moving={moving} labels={labels} />
      <Lamps light={light} pose={pose} />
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
