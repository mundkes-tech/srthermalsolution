import { FLOOR, HINGE } from "./parts";

/* Where everything is, for any moment of the hero or the machine story. Plain numbers, no three.js. */

/** Everything that moves. Anything may write to it; the furnace reads it on each frame. All 0 to 1 except yaw and spread. */
export type Pose = {
  yaw: number; door: number; load: number;
  /** How far the camera has gone over to the control cabinet. */
  controls: number;
  /** How far the furnace has come apart, and how wide that is. Narrow screens use a smaller spread. */
  explode: number; spread: number;
  /** How far the door swings when it is fully open, in radians. */
  wide: number;
  /** Keeps the furnace the same size when the door opens. The hero uses this. */
  steady?: boolean;
};

export type Goal = Pose & {
  pitch: number;
  /** Slow turn a few degrees to either side of yaw. */
  sway?: boolean;
  /** Always go straight to the goal, for still pictures. */
  snap?: boolean;
  /** Go straight to the goal once, for example when the canvas has moved to another part of the page. */
  jump?: boolean;
  /** Follow the scroll position closely instead of playing at the door's own speed. */
  scrub?: boolean;
  /** Still pictures are drawn with extra room round the edge: [across, down]. */
  pad?: [number, number];
  /** Written back: the width and height being framed, and where each label sits, 0 to 1. */
  frame?: [number, number];
  spots?: [number, number][];
};

/** Where the furnace starts: 32 degrees from straight ahead. The still picture is drawn at this angle too. */
export const FRONT = -0.56;
/** Nearly straight ahead with the door open, so the gears are seen and the door does not need much width. */
export const FRONT_OPEN = -0.09;
export const rest: Goal = { yaw: FRONT, pitch: 0.1, door: 0, load: 0, controls: 0, explode: 0, spread: 1, wide: 1.95 };
/** In the hero the door opens about 70 degrees: enough to show the gears, and it comes towards the visitor. */
export const HERO = { wide: 1.22, steady: true };

export const PIVOT = -1.45; // The furnace turns about the middle of its body, not its front face.
export const eased = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * c * (c * (c * 6 - 15) + 10); };

/** How far the door has swung, in radians. It waits until the handwheels are clear. */
export const swing = (door: number, wide: number) => eased((door - 0.26) / 0.74) * wide;

/** Exploded view: how far each group slides forward. The body and frame stay. */
export const APART = { chamber: 3.6, load: 6.7, ring: 8.5, door: 11 };

export const CABINET_SPOT: [number, number, number] = [6.9, 0, 1.2];

/** One label per part, in the same order as the words in lib/content. Points are on the closed furnace. */
export const LABELS: { at: [number, number, number]; moves: number }[] = [
  { at: [0.1, -1.6, 0.2], moves: APART.door },
  { at: [0, 2.32, -0.07], moves: APART.ring },
  { at: [0.2, 0.55, -1.1], moves: APART.load },
  { at: [0, -1.24, -1.7], moves: APART.chamber },
  { at: [0, 2.13, -2.2], moves: 0 },
  { at: [1.04, -1.04, 0.58], moves: APART.ring },
  { at: [1.8, FLOOR + 0.5, -1.7], moves: 0 },
];

type P3 = [number, number, number];
export type Frame = { width: number; height: number; x: number; y: number; z: number };

/** Turns a point on the furnace with the furnace. */
export const turnedBy = (yaw: number, [x, y, z]: P3): P3 => {
  const cos = Math.cos(yaw), sin = Math.sin(yaw), d = z - PIVOT;
  return [x * cos + d * sin, y, d * cos - x * sin];
};

/** Frames the furnace as it stands: the body, the hinge, and the door wherever it has swung to. */
function whole({ yaw, door, load, wide }: Pose): Frame {
  const open = swing(door, wide);
  const reach = (l: number): P3 => [HINGE[0] + l * Math.cos(open), 0, HINGE[2] + l * Math.sin(open)];
  let left = Infinity, right = -Infinity;
  const edge: P3[] = [[-3.35, 0, 0.55], [2.32, 0, 0], [2.15, 0, -4.15], [-2.15, 0, -4.15], reach(1.2), reach(4.7), [0, 0, load * 2.75]];
  for (const p of edge) {
    const [x, , z] = turnedBy(yaw, p);
    const across = x * (1 + z / 20);
    left = Math.min(left, across);
    right = Math.max(right, across);
  }
  return { width: Math.max(7, right - left + 0.5), height: 7.5 + Math.min(1, open) * 0.5, x: (left + right) / 2, y: -0.6, z: 0 };
}

/** Frames any set of points as the camera sees them, looking down by pitch. */
function around(points: P3[], pitch: number, aspect: number, room: number): Frame {
  const cos = Math.cos(pitch), sin = Math.sin(pitch);
  const seen = points.map(([x, y, z]): P3 => [x, y * cos - z * sin, z * cos + y * sin]);
  let low: number[] = [], high: number[] = [], away = Infinity, near = 0;
  // Twice: the second time knows how far away the camera is, so near parts count for more.
  for (let pass = 0; pass < 2; pass++) {
    const flat = seen.map(([x, y, z]) => { const k = away / (away - z + near) || 1; return [x * k, y * k, z]; });
    low = [0, 1, 2].map((i) => Math.min(...flat.map((q) => q[i])));
    high = [0, 1, 2].map((i) => Math.max(...flat.map((q) => q[i])));
    near = (low[2] + high[2]) / 2;
    away = Math.max(high[1] - low[1], (high[0] - low[0]) / aspect) / 0.425;
  }
  const x = (low[0] + high[0]) / 2, up = (low[1] + high[1]) / 2;
  return { width: high[0] - low[0] + room, height: high[1] - low[1] + room, x, y: up * cos + near * sin, z: near * cos - up * sin };
}

export function framing(p: Pose, pitch: number, aspect: number): Frame {
  const mix = (a: Frame, b: Frame, t: number): Frame =>
    ({ width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
  let frame = whole(p);
  if (p.steady) {
    // One fixed frame for the whole door movement. Only turning the furnace well away from the front leaves it.
    const yaw = Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw));
    const away = Math.max(FRONT - yaw, yaw - FRONT_OPEN, 0);
    const fixed = whole({ ...p, yaw: FRONT, door: 0, load: 0 });
    fixed.y += Math.min(1, swing(p.door, p.wide)) * 0.14; // Room above for the hoses on the open door.
    frame = mix(fixed, frame, eased((away - 0.12) / 0.5));
  }
  const c = eased(p.controls), e = eased(p.explode);
  if (c) {
    // Wide screens keep part of the furnace in view, so it is clear what the cabinet belongs to.
    const wide = aspect > 1.2;
    frame = mix(frame, { width: 3.4, height: wide ? 5.9 : 6.1, x: CABINET_SPOT[0] - (wide ? 0.6 : 0.05), y: wide ? -0.7 : -0.6, z: 1.2 }, c);
  }
  if (e) {
    const s = p.spread, points: P3[] = [];
    for (const [x, y] of [[-3.3, 1.3], [-3.3, -2.2], [1.4, 0], [0.2, 2.6]]) points.push([x, y, APART.door * s + 0.6]);
    for (const a of [0, 1.05, 2.1, 3.14, 4.2, 5.24]) for (const z of [APART.ring * s, -4.1]) points.push([Math.cos(a) * 2.35, Math.sin(a) * 2.35, z]);
    for (const x of [-2, 2]) for (const z of [-0.2, -3.3]) points.push([x, FLOOR, z]);
    frame = mix(frame, around(points.map((q) => turnedBy(p.yaw, q)), pitch, aspect, 0.7), e);
  }
  return frame;
}
