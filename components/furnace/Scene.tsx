"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { buildKit, Furnace, PIVOT, swing, type Kit, type Pose } from "./Furnace";
import { HINGE } from "./parts";

export type Goal = { yaw: number; pitch: number; door: number; load: number; sway: boolean; snap: boolean };

/** Studio: a large overhead softbox, two tall side strips and a low front fill. Built here, nothing is downloaded. */
function Studio({ light }: { light: boolean }) {
  return (
    <>
      <Environment resolution={light ? 256 : 512} frames={1}>
        <color attach="background" args={["#565b61"]} />
        <Lightformer form="rect" intensity={3.2} position={[0, 9, 2]} rotation-x={Math.PI / 2} scale={[11, 7, 1]} />
        <Lightformer form="rect" intensity={2.6} position={[-9, 2.5, 4]} rotation-y={Math.PI / 2.6} scale={[2.6, 9, 1]} />
        <Lightformer form="rect" intensity={3} position={[9, 2, 3]} rotation-y={-Math.PI / 2.4} scale={[2, 9, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[1, 5, 11]} rotation-y={Math.PI} scale={[8, 2.4, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[4, 4, -10]} scale={[9, 3, 1]} />
        {/* Two tall strips behind the visitor. Their reflection travels across the paint as the furnace turns. */}
        <Lightformer form="rect" intensity={6} position={[3.4, -2, 10]} rotation-y={Math.PI} scale={[1.5, 10, 1]} />
        <Lightformer form="rect" intensity={5} position={[-5.5, -2, 9]} rotation-y={Math.PI} scale={[0.9, 10, 1]} />
        <Lightformer form="rect" color="#8a8e93" intensity={0.8} position={[0, -7, 0]} rotation-x={-Math.PI / 2} scale={[24, 24, 1]} />
      </Environment>
      {/* A spotlight, not a sun: its soft edge shades the big flat faces from bright to dark. */}
      <spotLight
        castShadow position={[4.2, 10.5, 12]} target-position={[-0.4, 0.5, 0.8]} angle={0.4} penumbra={1} decay={0} intensity={3.1} color="#fffdf8"
        shadow-mapSize={light ? [1024, 1024] : [2048, 2048]} shadow-radius={light ? 2.5 : 4} shadow-normalBias={0.03} shadow-bias={-0.0003}
        shadow-camera-near={6} shadow-camera-far={30}
      />
      <directionalLight position={[-7, 3, 4]} intensity={0.5} color="#eef4ff" />
    </>
  );
}

/** Moves the pose towards the goal and keeps the whole machine in frame at any canvas shape. */
function Director({ goal, pose, onReady }: { goal: RefObject<Goal>; pose: RefObject<Pose>; onReady: () => void }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const view = useRef({ pitch: goal.current.pitch, sway: 0, frames: 0 });

  useFrame(({ size }, raw) => {
    const g = goal.current, p = pose.current, v = view.current;
    const dt = Math.min(raw, 0.05);
    const follow = (a: number, b: number, speed: number) => (g.snap ? b : THREE.MathUtils.damp(a, b, speed, dt));
    const towards = (a: number, b: number, seconds: number) => (g.snap ? b : a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt / seconds));
    // A slow turn from side to side. The front stays in view, so the best side is never hidden for long.
    if (g.sway && !g.snap) { v.sway += dt * 0.16; g.yaw += Math.cos(v.sway) * dt * 0.16 * 0.62; }
    p.yaw = follow(p.yaw, g.yaw, 5);
    p.door = towards(p.door, g.door, 3.6);
    p.load = towards(p.load, g.load, 2.6);
    v.pitch = follow(v.pitch, g.pitch, 5);

    // Frame what is really there: the body, the hinge, and the door wherever it has swung to.
    const open = swing(p.door), cos = Math.cos(p.yaw), sin = Math.sin(p.yaw);
    const reach = (l: number): [number, number] => [HINGE[0] + l * Math.cos(open), HINGE[2] - PIVOT + l * Math.sin(open)];
    let left = Infinity, right = -Infinity;
    for (const [x, z] of [[-3.35, 2], [2.32, 1.45], [2.15, -2.7], [-2.15, -2.7], reach(1.2), reach(4.7), [0, 1.45 + p.load * 2.75]]) {
      const across = (x * cos + z * sin) * (1 + (z * cos - x * sin) / 20);
      left = Math.min(left, across);
      right = Math.max(right, across);
    }
    const width = Math.max(7, right - left + 0.5);
    const height = 7.5 + Math.min(1, open) * 0.5;
    const fov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2;
    const distance = Math.max(height / fov, width / (fov * (size.width / size.height))) + 1.2;
    const shift = (left + right) / 2;
    camera.position.set(shift, -0.6 + Math.sin(v.pitch) * distance, Math.cos(v.pitch) * distance);
    camera.lookAt(shift, -0.6, 0);
    if (++v.frames === 3) onReady();
  });
  return null;
}

/** Prepares every material in the background before the first picture, so the page never freezes. */
function Warm({ onWarm }: { onWarm: () => void }) {
  const { gl, scene, camera } = useThree();
  useLayoutEffect(() => {
    // Neutral keeps the real paint colours; the usual film curve turns yellow into mustard.
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 0.86;
  }, [gl]);
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera).then(() => { if (alive) onWarm(); });
    return () => { alive = false; };
  }, [gl, scene, camera, onWarm]);
  return null;
}

export default function Scene({ goal, light, running, onReady, onLost }: { goal: RefObject<Goal>; light: boolean; running: boolean; onReady: () => void; onLost: () => void }) {
  const pose = useRef<Pose>({ yaw: goal.current.yaw, door: goal.current.door, load: goal.current.load });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [kit, setKit] = useState<Kit>();
  useEffect(() => {
    let alive = true;
    let made: Kit | undefined;
    buildKit(light).then((k) => {
      made = k;
      if (alive) setKit(k);
      else k.dispose();
    }).catch(onLost);
    return () => { alive = false; made?.dispose(); };
  }, [light, onLost]);
  const [warm, setWarm] = useState(false);
  const [onWarm] = useState(() => () => setWarm(true));
  // Sharpness follows the device: it drops a little if frames are slow and rises if there is time to spare.
  const [low, high] = light ? [0.9, 1.6] : [1, 2];
  const [dpr, setDpr] = useState(light ? 1.25 : 1.5);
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
      dpr={Math.min(dpr, window.devicePixelRatio)}
      camera={{ fov: 24, near: 1, far: 80, position: [0, 1, 18] }}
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
      <Studio light={light} />
      {kit && <Furnace pose={pose} kit={kit} />}
      <PerformanceMonitor flipflops={3} onChange={({ factor }) => setDpr(Math.round((low + (high - low) * factor) * 8) / 8)} />
      {kit && <Warm onWarm={onWarm} />}
      <Director goal={goal} pose={pose} onReady={onReady} />
    </Canvas>
  );
}
