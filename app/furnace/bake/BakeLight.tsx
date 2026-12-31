"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import * as THREE from "three";

/*
 * Makes public/models/studio-light.bin. Only needed again if the studio lights below change:
 * run the dev server, open /furnace/bake and save the file it offers.
 * Visitors then get finished light instead of computing it, which used to freeze the page.
 */
function Bake({ onDone }: { onDone: (file: Blob) => void }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const timer = setTimeout(async () => {
      const maker = new THREE.PMREMGenerator(gl);
      const target = maker.fromCubemap(scene.environment as THREE.CubeTexture);
      const gpu = gl.getContext() as WebGL2RenderingContext;
      const texture = (gl.properties.get(target.texture) as { __webglTexture: WebGLTexture }).__webglTexture;
      const levels = target.texture.mipmaps!.length;
      const size = target.width;
      const raw: Uint16Array[] = [];
      const frame = gpu.createFramebuffer();
      gpu.bindFramebuffer(gpu.READ_FRAMEBUFFER, frame);
      for (let face = 0; face < 6; face++)
        for (let level = 0; level < levels; level++) {
          const w = size >> level;
          const pixels = new Uint16Array(w * w * 4);
          gpu.framebufferTexture2D(gpu.READ_FRAMEBUFFER, gpu.COLOR_ATTACHMENT0, gpu.TEXTURE_CUBE_MAP_POSITIVE_X + face, texture, level);
          gpu.readPixels(0, 0, w, w, gpu.RGBA, gpu.HALF_FLOAT, pixels);
          raw.push(pixels);
        }
      // Per colour: drop 3 of 10 fraction bits, store the change from the last pixel, low bytes then high bytes, gzip.
      const n = raw.reduce((t, r) => t + r.length / 4, 0);
      const out = new Uint8Array(4 + n * 6);
      out.set(new Uint8Array(new Uint16Array([size, levels]).buffer));
      for (let c = 0; c < 3; c++) {
        let last = 0, k = 4 + c * n * 2;
        for (const r of raw)
          for (let i = c; i < r.length; i += 4, k++) {
            const v = (r[i] + 4) >> 3;
            const d = (v - last) & 0xffff;
            last = v;
            out[k] = d & 255;
            out[k + n] = d >> 8;
          }
      }
      onDone(await new Response(new Blob([out]).stream().pipeThrough(new CompressionStream("gzip"))).blob());
    }, 500);
    return () => clearTimeout(timer);
  }, [gl, scene, onDone]);
  return null;
}

export function BakeLight() {
  const [file, setFile] = useState<string>();
  const [done] = useState(() => (b: Blob) => setFile(URL.createObjectURL(b)));
  return (
    <main className="p-8">
      {file ? <a id="file" className="link" href={file} download="studio-light.bin">Save studio-light.bin</a> : <p>Working</p>}
      <div style={{ height: 160 }}><Canvas>
      <Environment resolution={256} frames={1}>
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
        <Bake onDone={done} />
      </Canvas></div>
    </main>
  );
}
