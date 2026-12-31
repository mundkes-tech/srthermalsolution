import * as THREE from "three";
import { Assembly, box, extrude, gear, hex, hose, pipe, polygon, rod, sector, turned, type V3 } from "./shapes";

/*
 * Proportions are measured from reference/hero/front.jpg (100 photo pixels = 1 unit), with the
 * centre of the yellow ring at 0,0,0 and its front face at z = 0. The depth of the body behind the
 * ring is not visible in the photos, so it is an assumption. That is why the page says "Illustrative model".
 */
export type Paint =
  | "yellow" | "blue" | "black" | "red" | "cladding" | "steel" | "machined" | "shield" | "darkSteel" | "copper" | "rubber" | "retort" | "tray" | "plate";

export const HINGE: V3 = [-3.02, 0, 0.35];
export const CLAMP_RADIUS = 1.47;
export const CLAMP_ANGLES = [45, 135, 225, 315].map((d) => (d * Math.PI) / 180);
export const FLOOR = -3.46;
const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;

/** Hands the page back to the visitor between two assemblies, so nothing freezes while the model is made. */
const breathe = () => new Promise<void>((r) => setTimeout(r));

export async function buildFurnace(light: boolean) {
  const round = light ? 72 : 144;
  const small = light ? 14 : 28;

  /* Yellow ring: three plates with real joints, a rolled rim and domed bolts. */
  const ring = new Assembly<Paint>(["rubber"]);
  const gap = 0.0014;
  for (const [from, to] of [[29, 151], [151, 253], [253, 389]])
    ring.add("yellow", extrude(sector(1.415, 2.32, rad(from) + gap, rad(to) - gap), 0.13, 0.013, light ? 36 : 72), [0, 0, -0.13]);
  ring.add("yellow", turned([[2.2, -0.5, 0.01], [2.295, -0.5, 0.02], [2.295, -0.12, 0.01], [2.2, -0.12, 0.01]], round));
  ring.add("darkSteel", turned([[1.4, -0.2], [2.21, -0.2], [2.21, -0.1], [1.4, -0.1]], round));
  for (let i = 0; i < 12; i++) {
    const a = rad(i * 30 + 13);
    ring.add("yellow", turned([[0, -0.01], [0.05, -0.01, 0.006], [0.05, 0.012, 0.012], [0.028, 0.034, 0.014], [0, 0.036]], small, false), [Math.cos(a) * 2.14, Math.sin(a) * 2.14, 0]);
  }
  // Lifting lugs on top.
  for (const a of [rad(114), rad(62)]) {
    const s = polygon([[-0.13, 0], [0.13, 0], [0.13, 0.24]]);
    s.absarc(0, 0.24, 0.13, 0, Math.PI, false);
    const eye = new THREE.Path();
    eye.absarc(0, 0.24, 0.058, 0, TAU, true);
    s.holes.push(eye);
    ring.add("red", extrude(s, 0.1, 0.014, small), [Math.cos(a) * 2.24, Math.sin(a) * 2.24, -0.4]);
  }
  // Small test cock on the right of the ring.
  ring.add("copper", rod(0.045, 0.16, small), [1.62, -0.05, 0]);
  ring.add("copper", hex(0.066, 0.06), [1.62, -0.05, 0.05]);
  ring.add("steel", rod(0.022, 0.34, small, 0.008), [1.62, -0.05, 0.13], [0, Math.PI / 2, -0.35]);

  const ringBuilt = ring.build();
  await breathe();

  /* Chamber mouth and inside. */
  const chamber = new Assembly<Paint>(["rubber"]);
  chamber.add("black", turned([[1.2, -0.3], [1.4, -0.3], [1.4, 0.05, 0.02], [1.2, 0.05, 0.02]], round));
  chamber.add("machined", turned([[1.25, 0.03], [1.345, 0.03], [1.345, 0.062, 0.008], [1.25, 0.062, 0.008]], round));
  const wall: [number, number, number?][] = [[1.2, 0.04]];
  for (let z = -0.25; z > -3.1; z -= 0.42) wall.push([1.2, z], [1.165, z - 0.03, 0.015], [1.165, z - 0.07, 0.015], [1.2, z - 0.1]);
  wall.push([1.2, -3.2, 0.12], [0.9, -3.3, 0.1], [0, -3.34]);
  chamber.add("retort", turned(wall, round, false));
  for (const x of [-0.52, 0.52]) chamber.add("tray", box(0.09, 0.12, 3.1, 0.012), [x, -1.02, -1.62]);

  const chamberBuilt = chamber.build();
  await breathe();

  /* Insulated body behind the ring. */
  const body = new Assembly<Paint>(["rubber"]);
  const shell: [number, number, number?][] = [[0, -4.16], [0.9, -4.1, 0.3], [1.75, -3.92, 0.3], [2.13, -3.66, 0.12]];
  for (let i = 5; i >= 0; i--) {
    const z = -0.5 - i * 0.53;
    shell.push([2.13, z - 0.49, 0.008], [2.105, z - 0.482, 0.004], [2.105, z - 0.468, 0.004], [2.13, z - 0.46, 0.008]);
  }
  shell.push([2.13, -0.48]);
  body.add("cladding", turned(shell, round, false));
  for (const z of [-0.78, -1.84, -2.9]) {
    body.add("steel", turned([[2.12, z - 0.045], [2.148, z - 0.045, 0.008], [2.148, z + 0.045, 0.008], [2.12, z + 0.045]], round));
    body.add("steel", box(0.07, 0.16, 0.13, 0.012), [2.16 * Math.cos(rad(38)), 2.16 * Math.sin(rad(38)), z], [0, 0, rad(38)]);
  }
  body.add("darkSteel", turned([[2.1, -3.76], [2.2, -3.76, 0.015], [2.2, -3.66, 0.015], [2.1, -3.66]], round));

  const bodyBuilt = body.build();
  await breathe();

  /* Blue frame. */
  const frame = new Assembly<Paint>(["rubber"]);
  const leg = (side: 1 | -1) => {
    const r = 2.15;
    const s = new THREE.Shape();
    const outer = 1.93, top = 1.12;
    s.moveTo(outer * side, FLOOR + 0.06);
    s.lineTo(outer * side, -Math.sqrt(r * r - outer * outer));
    const a0 = Math.atan2(-Math.sqrt(r * r - outer * outer), outer * side);
    const a1 = Math.atan2(-Math.sqrt(r * r - top * top), top * side);
    s.absarc(0, 0, r, a0, a1, side === 1);
    s.lineTo(1.4 * side, FLOOR + 0.06);
    s.closePath();
    return s;
  };
  for (const [z, d] of [[-0.68, 0.46], [-3.2, 0.4]] as const) {
    for (const side of [1, -1] as const) {
      frame.add("blue", extrude(leg(side), d, 0.024, 20), [0, 0, z]);
      frame.add("blue", box(0.74, 0.07, d + 0.2, 0.014), [1.665 * side, FLOOR + 0.035, z + d / 2]);
      if (z > -1) for (const [x, y] of [[1.54, -3.12], [1.8, -3.12], [1.54, -3.3], [1.8, -3.3]]) {
        frame.add("steel", rod(0.052, 0.012, small, 0.004), [x * side, y, z + d]);
        frame.add("steel", hex(0.036, 0.034), [x * side, y, z + d + 0.01]);
      }
    }
    frame.add("blue", box(2.95, 0.5, 0.26, 0.026), [0, -2.96, z + d / 2 - 0.03]);
  }
  for (const side of [1, -1]) frame.add("blue", box(0.24, 0.32, 2.3, 0.024), [1.7 * side, -3.04, -1.75]);

  const frameBuilt = frame.build();
  await breathe();

  /* Hinge post: fixed to the body. */
  const post = new Assembly<Paint>(["rubber"]);
  post.add("blue", box(1.05, 2.2, 0.56, 0.024), [-2.34, 0.1, -0.37]);
  for (const y of [1.26, -1.06]) {
    // Seen from above; the outline's y axis points to the back once it is laid flat.
    post.add("blue", extrude(polygon([[-3.1, -0.62], [-2.86, -0.62], [-2.55, -0.1], [-2.55, 0.62], [-2.86, 0.62], [-3.26, 0.05], [-3.26, -0.46]].reverse() as [number, number][]), 0.11, 0.016), [0, y - 0.055, 0], [-Math.PI / 2, 0, 0]);
    for (const x of [-3.18, -2.86]) post.add("steel", hex(0.045, 0.04), [x, y + (y > 0 ? 0.055 : -0.055), 0.12], [y > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0]);
  }
  post.add("blue", box(0.3, 2.2, 0.12, 0.016), [-2.98, 0.1, -0.14]);
  post.add("steel", rod(0.085, 2.62, small * 2), [HINGE[0], 1.41, HINGE[2]], [Math.PI / 2, 0, 0]);
  post.add("blue", rod(0.15, 0.09, small * 2, 0.02), [HINGE[0], 1.4, HINGE[2]], [Math.PI / 2, 0, 0]);
  for (const [top, h] of [[1.2, 0.5], [-0.53, 0.46]]) post.add("blue", rod(0.165, h, small * 2, 0.018), [HINGE[0], top, HINGE[2]], [Math.PI / 2, 0, 0]);

  const postBuilt = post.build();
  await breathe();

  /* Door, arm, pipes: everything here swings together round the hinge. */
  const door = new Assembly<Paint>(["rubber"]);
  door.add("black", turned([
    [0, 0.1], [1.37, 0.1, 0.01], [1.37, 0.25, 0.028], [1.06, 0.262, 0.04], [0.98, 0.33, 0.06], [0.7, 0.425, 0.25], [0.35, 0.468, 0.25], [0, 0.476],
  ], round, false));
  door.add("black", new THREE.TorusGeometry(1.035, 0.012, 8, round), [0, 0, 0.272]);
  door.add("black", rod(0.4, 0.34, small * 2, 0.03), [0, 0.08, 0.36]);
  // Inner face, seen when the door is open: seal, heat shield and its fixings.
  door.add("rubber", turned([[1.27, 0.076], [1.32, 0.076], [1.32, 0.11], [1.27, 0.11]].reverse() as [number, number][], round));
  door.add("shield", turned([[0, -0.1], [1.06, -0.1, 0.02], [1.1, -0.06, 0.02], [1.1, 0.11], [0, 0.11]], round, false));
  door.add("steel", turned([[0.72, -0.112], [0.76, -0.112, 0.006], [0.76, -0.09], [0.72, -0.09]], round));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    door.add("steel", hex(0.04, 0.035), [Math.cos(a) * 0.92, Math.sin(a) * 0.92, -0.098], [Math.PI, 0, 0]);
  }
  // Slotted lugs that the clamps close on.
  for (const a of CLAMP_ANGLES) {
    const s = new THREE.Shape([[-0.12, -0.13], [0.12, -0.13], [0.24, -0.075], [0.24, -0.048], [0.1, -0.048], [0.1, 0.048], [0.24, 0.048], [0.24, 0.075], [0.12, 0.13], [-0.12, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)));
    door.add("black", extrude(s, 0.15, 0.012), [Math.cos(a) * 1.38, Math.sin(a) * 1.38, 0.13], [0, 0, a]);
  }
  // Handle and the two short stubs at the bottom of the door.
  door.add("black", pipe([[0.56, 0.3, 0.36], [0.56, 0.3, 0.6], [0.56, -0.2, 0.6], [0.56, -0.2, 0.36]], 0.03, 0.09, 60, small));
  door.add("black", rod(0.045, 0.42, small), [0.0, -1.33, 0.19], [Math.PI / 2, 0, 0]);
  door.add("steel", rod(0.04, 0.26, small), [0.16, -1.33, 0.19], [Math.PI / 2, 0, 0]);
  door.add("steel", hex(0.058, 0.07), [0.16, -1.4, 0.19], [Math.PI / 2, 0, 0]);

  // Arm: one plate section, bent where it meets the hinge.
  const line = new THREE.CurvePath<THREE.Vector2>();
  line.add(new THREE.CubicBezierCurve(new THREE.Vector2(-3.02, 0.35), new THREE.Vector2(-2.8, 0.36), new THREE.Vector2(-2.76, 0.77), new THREE.Vector2(-2.38, 0.77)));
  line.add(new THREE.LineCurve(new THREE.Vector2(-2.38, 0.77), new THREE.Vector2(0.02, 0.77)));
  const spine = [...(line.curves[0] as THREE.CubicBezierCurve).getPoints(22), new THREE.Vector2(0.02, 0.77)];
  const offset = (d: number) => spine.map((p, i) => {
    const t = spine[Math.min(i + 1, spine.length - 1)].clone().sub(spine[Math.max(i - 1, 0)]).normalize();
    return new THREE.Vector2(p.x - t.y * d, -(p.y + t.x * d));
  });
  const armShape = new THREE.Shape([...offset(0.14), ...offset(-0.14).reverse()]);
  door.add("blue", extrude(armShape, 1.1, 0.022, 4), [0, -0.46, 0], [-Math.PI / 2, 0, 0]);
  door.add("blue", rod(0.175, 1.14, small * 2, 0.02), [HINGE[0], 0.66, HINGE[2]], [Math.PI / 2, 0, 0]);
  // Lifting eye on the arm.
  const eyeShape = polygon([[-0.18, 0], [0.18, 0], [0.1, 0.2]]);
  eyeShape.absarc(0, 0.2, 0.1, 0, Math.PI, false);
  const eyeHole = new THREE.Path();
  eyeHole.absarc(0, 0.19, 0.045, 0, TAU, true);
  eyeShape.holes.push(eyeHole);
  door.add("blue", extrude(eyeShape, 0.09, 0.012, small), [-1.5, 0.62, 0.72]);
  // Upright bar that carries the door.
  door.add("blue", rod(0.088, 1.66, small * 2, 0.02), [0.08, 0.84, 0.92], [Math.PI / 2, 0, 0]);
  for (const y of [0.88, -0.84]) door.add("blue", rod(0.062, 0.09, small, 0.02), [0.08, y + 0.03, 0.92], [Math.PI / 2, 0, 0]);
  for (const y of [0.68, -0.66]) {
    door.add("blue", box(0.13, 0.13, 0.52, 0.016), [0.08, y, 0.66]);
    door.add("blue", rod(0.13, 0.12, small * 2, 0.018), [0.08, y + 0.06, 0.92], [Math.PI / 2, 0, 0]);
  }

  await breathe();

  // Copper pipes, clips, nuts and hoses.
  const front = 0.985;
  door.add("copper", pipe([[-3.23, -0.12, 0.6], [-3.23, 0.49, 0.6], [-2.72, 0.49, front], [-0.5, 0.49, front], [-0.5, 1.02, front]], 0.034, 0.17, light ? 80 : 150, small));
  door.add("copper", pipe([[-3.0, -0.12, 0.63], [-3.0, 0.22, 0.63], [-2.6, 0.22, front], [-0.25, 0.22, front], [-0.25, 1.02, front]], 0.034, 0.17, light ? 80 : 150, small));
  for (const y of [0.49, 0.22]) {
    for (const x of [-2.28, -1.72, -0.86]) door.add("steel", box(0.05, 0.13, 0.11, 0.01), [x, y, 0.95]);
    door.add("copper", hex(0.06, 0.17), [-1.42, y, front], [0, Math.PI / 2, 0]);
  }
  const joint = (x: number, y: number, z: number) => {
    door.add("copper", hex(0.066, 0.12), [x, y, z], [-Math.PI / 2, 0, 0]);
    door.add("steel", rod(0.05, 0.14, small), [x, y + 0.1, z], [-Math.PI / 2, 0, 0]);
  };
  joint(-0.5, 0.98, front);
  joint(-0.25, 0.98, front);
  joint(0.0, 1.5, 0.2);
  joint(0.25, 1.5, 0.2);
  for (const x of [0, 0.25]) door.add("copper", rod(0.036, 0.3, small), [x, 1.26, 0.2], [-Math.PI / 2, 0, 0]);
  door.add("rubber", hose([[-0.5, 1.16, front], [-0.56, 1.6, 0.98], [-0.66, 2.05, 0.92], [-0.52, 2.46, 0.74], [-0.2, 2.52, 0.5], [-0.02, 2.2, 0.28], [0, 1.72, 0.2]], 0.043, 72, small));
  door.add("rubber", hose([[-0.25, 1.16, front], [-0.3, 1.6, 0.99], [-0.36, 2.1, 0.94], [-0.2, 2.56, 0.76], [0.06, 2.62, 0.5], [0.24, 2.25, 0.28], [0.25, 1.72, 0.2]], 0.043, 72, small));
  for (const [x, z] of [[-3.23, 0.6], [-3.0, 0.63]]) {
    door.add("copper", hex(0.066, 0.14), [x, -0.1, z], [Math.PI / 2, 0, 0]);
    door.add("steel", rod(0.05, 0.16, small), [x, -0.2, z], [Math.PI / 2, 0, 0]);
  }
  door.add("rubber", hose([[-3.23, -0.34, 0.6], [-3.26, -1.0, 0.62], [-3.28, -1.8, 0.6], [-3.12, -2.3, 0.5], [-2.94, -2.1, 0.36], [-2.94, -1.5, 0.25], [-2.96, -1.12, 0.2]], 0.043, 72, small));
  door.add("rubber", hose([[-3.0, -0.34, 0.63], [-3.04, -1.0, 0.7], [-3.1, -1.75, 0.72], [-3.0, -2.12, 0.6], [-2.84, -1.95, 0.44], [-2.82, -1.5, 0.32], [-2.84, -1.12, 0.24]], 0.043, 72, small));

  // Nameplate.
  door.add("steel", box(1.72, 0.47, 0.03, 0.01), [-1.28, -0.19, 0.922]);
  for (const [x, y] of [[-2.08, 0], [-0.48, 0], [-2.08, -0.38], [-0.48, -0.38]]) door.add("machined", rod(0.02, 0.018, 12, 0.006), [x, y, 0.94]);

  const doorBuilt = door.build();
  await breathe();

  /* One clamp. It hangs on the ring, pointing out of the page, and swings clear when the door opens. */
  const clamp = new Assembly<Paint>(["rubber"]);
  clamp.add("machined", rod(0.03, 0.62, small, 0.008), [0, 0, 0]);
  clamp.add("machined", turned([[0, 0.29], [0.08, 0.29, 0.008], [0.08, 0.32, 0.008], [0, 0.32]], small, false));
  clamp.add("blue", turned([[0, 0.32], [0.065, 0.32, 0.01], [0.055, 0.47, 0.02], [0.075, 0.5, 0.012], [0.075, 0.6, 0.02], [0, 0.6]], small, false));
  const wheel = new Assembly<Paint>(["rubber"]);
  wheel.add("blue", new THREE.TorusGeometry(0.185, 0.029, light ? 10 : 16, light ? 32 : 56), [0, 0, 0.58]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 2;
    wheel.add("blue", box(0.16, 0.042, 0.026, 0.01), [Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.565], [0, 0, a]);
  }
  wheel.add("machined", hex(0.036, 0.035), [0, 0, 0.6]);
  const yoke = new Assembly<Paint>(["rubber"]);
  for (const y of [-0.055, 0.055]) yoke.add("blue", box(0.13, 0.032, 0.11, 0.01), [0, y, 0.035]);
  yoke.add("steel", rod(0.02, 0.17, 12, 0.005), [0, 0.085, 0.05], [Math.PI / 2, 0, 0]);

  /* Tray and trolley. The gears sit on top. */
  const tray = new Assembly<Paint>(["rubber"]);
  const depth = 2.05, mid = -1.32;
  for (const x of [-0.99, 0.99]) tray.add("tray", box(0.07, 0.1, depth, 0.012), [x, -0.65, mid]);
  for (const z of [-1, 1]) tray.add("tray", box(2.05, 0.1, 0.07, 0.012), [0, -0.65, mid + (z * depth) / 2]);
  for (let i = 0; i < 9; i++) tray.add("tray", box(0.075, 0.06, depth, 0.01), [-0.8 + i * 0.2, -0.65, mid]);
  for (const z of [-0.6, 0, 0.6]) tray.add("tray", box(1.9, 0.09, 0.1, 0.012), [0, -0.735, mid + z]);
  for (const x of [-0.52, 0.52]) tray.add("tray", box(0.12, 0.19, depth, 0.014), [x, -0.865, mid]);

  const trayBuilt = tray.build();
  await breathe();

  /* Gears: three across, three deep, stacked. Every one is a real solid. */
  const height = 0.27;
  const gears: { position: V3; turn: number }[] = [];
  for (let row = 0; row < (light ? 2 : 3); row++)
    for (let col = -1; col <= 1; col++)
      for (let level = 0; level < (col === 0 ? 5 : 4); level++)
        gears.push({ position: [col * 0.635, -0.6 + height * (level + 0.5) + level * 0.006, -0.64 - row * 0.655], turn: ((row * 7 + col * 5 + level * 3) % 11) * 0.11 });

  return {
    ring: ringBuilt, chamber: chamberBuilt, body: bodyBuilt, frame: frameBuilt, post: postBuilt, door: doorBuilt,
    clamp: clamp.build(), wheel: wheel.build(), yoke: yoke.build(), tray: trayBuilt,
    gears, gear: gear(light ? 20 : 24, 0.314, 0.11, height, light),
  };
}
export type FurnaceParts = Awaited<ReturnType<typeof buildFurnace>>;
