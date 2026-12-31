/* Surface grain as plain numbers. Runs in the worker, so nothing here may touch the page. */

/** Tileable soft noise, 0 to 1. Fixed seed, so the furnace looks the same on every visit. */
function noise(size: number, cells: number[], seed: number) {
  const out = new Float32Array(size * size);
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  let total = 0;
  cells.forEach((n, octave) => {
    const weight = 1 / (octave + 1);
    total += weight;
    const grid = Float32Array.from({ length: n * n }, random);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * n, gy = (y / size) * n;
        const x0 = Math.floor(gx), y0 = Math.floor(gy);
        const fx = gx - x0, fy = gy - y0;
        const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
        const g = (i: number, j: number) => grid[(j % n) * n + (i % n)];
        out[y * size + x] += weight * ((g(x0, y0) * (1 - u) + g(x0 + 1, y0) * u) * (1 - w) + (g(x0, y0 + 1) * (1 - u) + g(x0 + 1, y0 + 1) * u) * w);
      }
  });
  return out.map((n) => n / total);
}

const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n * 255)));

function bumps(size: number, cells: number[], seed: number, strength: number) {
  const h = noise(size, cells, seed);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const row = y * size, up = ((y + size - 1) % size) * size, down = ((y + 1) % size) * size;
    for (let x = 0; x < size; x++) {
      const nx = (h[row + ((x + size - 1) % size)] - h[row + ((x + 1) % size)]) * strength;
      const ny = (h[up + x] - h[down + x]) * strength;
      const l = 0.5 / Math.sqrt(nx * nx + ny * ny + 1);
      const i = (row + x) * 4;
      data[i] = byte(nx * l + 0.5);
      data[i + 1] = byte(ny * l + 0.5);
      data[i + 2] = byte(l + 0.5);
      data[i + 3] = 255;
    }
  }
  return data;
}

function roughness(size: number) {
  const wear = noise(size, [4, 9, 26, 60], 7);
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let i = 0; i < wear.length; i++) data[i * 4 + 1] = byte(0.66 + wear[i] * 0.5);
  return data;
}

export function buildSurfaces() {
  const size = 256;
  return { size, peel: bumps(size, [40, 64], 11, 5), coarse: bumps(size, [14, 34], 23, 6), rough: roughness(size) };
}
export type Surfaces = ReturnType<typeof buildSurfaces>;

/** One blurred rectangle: centre, size and blur in units of the floor, then how dark. */
type Patch = [x: number, y: number, w: number, h: number, blur: number, dark: number];
export type Shade = { width: number; height: number; data: Uint8Array };

/** How much of a blurred bar covers a point. The usual close fit to the bell curve's running total. */
const covered = (d: number, half: number, blur: number) => {
  const total = (x: number) => 1 / (1 + Math.exp(-1.702 * x));
  return total((d + half) / blur) - total((d - half) / blur);
};

function shade(width: number, height: number, across: number, down: number, patches: Patch[]): Shade {
  const data = new Uint8Array(width * height * 4);
  const clear = new Float32Array(width * height).fill(1);
  for (const [cx, cy, w, h, blur, dark] of patches) {
    const row = Float32Array.from({ length: width }, (_, i) => covered(((i + 0.5) / width - 0.5) * across - cx, w / 2, blur));
    const column = Float32Array.from({ length: height }, (_, i) => covered(((i + 0.5) / height - 0.5) * down - cy, h / 2, blur));
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) clear[y * width + x] *= 1 - dark * row[x] * column[y];
  }
  for (let i = 0; i < clear.length; i++) {
    const x = i % width, y = (i / width) | 0;
    // Fades out before the border, so the sheet it is drawn on can never be seen.
    const edge = Math.min(1, Math.min(x, width - 1 - x) / (width * 0.08), Math.min(y, height - 1 - y) / (height * 0.08));
    data[i * 4 + 3] = byte((1 - clear[i]) * edge);
  }
  return { width, height, data };
}

export function buildShades() {
  const feet: Patch[] = [];
  for (const x of [-1.665, 1.665]) for (const y of [-1.28, 1.28]) feet.push([x, y, 0.82, 0.69, 0.15, 0.75]);
  return {
    floor: shade(256, 256, 11, 11, [[0, 0, 4.95, 4.1, 0.86, 0.42], ...feet]),
    door: shade(128, 64, 5.4, 2.7, [[0, 0, 3.4, 0.68, 0.34, 0.5]]),
  };
}

/** The real nameplate reads "S. R. THERMAL SOLUTION", red then blue, on a pale plate. */
export function drawNameplate() {
  const c = new OffscreenCanvas(1536, 408);
  const x = c.getContext("2d")!;
  x.translate(0, c.height);
  x.scale(1, -1);
  x.fillStyle = "#d9dcdf";
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = "#a9aeb3";
  x.lineWidth = 6;
  x.strokeRect(40, 40, c.width - 80, c.height - 80);
  x.textBaseline = "middle";
  const words: [string, string][] = [["S. R. ", "#c3202a"], ["THERMAL SOLUTION", "#1d4a94"]];
  let size = 150;
  const measure = () => {
    x.font = `italic 700 ${size}px Arial, Helvetica, sans-serif`;
    return words.reduce((w, [t]) => w + x.measureText(t).width, 0);
  };
  size = Math.min(size, Math.floor((size * (c.width - 200)) / measure()));
  let left = (c.width - measure()) / 2;
  for (const [text, color] of words) {
    x.fillStyle = color;
    x.fillText(text, left, c.height / 2 + 6);
    left += x.measureText(text).width;
  }
  return c.transferToImageBitmap();
}

/** The analyser's sign, and the panel behind its window. The screens show plain traces and no readings. */
export function drawCabinet() {
  const c = new OffscreenCanvas(1024, 1100);
  const x = c.getContext("2d")!;
  x.translate(0, c.height);
  x.scale(1, -1);
  // Top 280 rows: the sign.
  x.fillStyle = "#eef0f2";
  x.fillRect(0, 0, 1024, 280);
  x.textBaseline = "middle";
  x.textAlign = "center";
  x.fillStyle = "#1d4a94";
  x.font = "700 112px Arial, Helvetica, sans-serif";
  x.fillText("GAS ANALYSER", 512, 104, 900);
  x.font = "italic 700 58px Arial, Helvetica, sans-serif";
  const [a, b] = ["S. R. ", "THERMAL SOLUTION"];
  const w = x.measureText(a).width, all = w + x.measureText(b).width;
  x.textAlign = "left";
  x.fillStyle = "#c3202a";
  x.fillText(a, 512 - all / 2, 212);
  x.fillStyle = "#1d4a94";
  x.fillText(b, 512 - all / 2 + w, 212);
  // The rest: the panel. It is 1.44 wide and 1.16 high, so one unit is about 710 pixels.
  const top = 280, u = 1024 / 1.44, midX = 512, midY = top + 410;
  const wall = x.createLinearGradient(0, top, 0, 1100);
  wall.addColorStop(0, "#59626b");
  wall.addColorStop(0.35, "#87919b");
  wall.addColorStop(1, "#98a2ab");
  x.fillStyle = wall;
  x.fillRect(0, top, 1024, 820);
  x.fillStyle = "rgba(20,26,32,.35)";
  for (const [sx, sy] of [[60, 60], [964, 60], [60, 760], [964, 760]]) { x.beginPath(); x.arc(sx, top + sy, 9, 0, 7); x.fill(); }
  const screen = (cx: number, cy: number, sw: number, sh: number, draw: (l: number, t: number, w: number, h: number) => void) => {
    const l = midX + (cx - sw / 2) * u, t = midY - (cy + sh / 2) * u;
    x.fillStyle = "#06131c";
    x.fillRect(l, t, sw * u, sh * u);
    draw(l, t, sw * u, sh * u);
  };
  screen(0.3, 0.2, 0.44, 0.3, (l, t, sw, sh) => {
    x.fillStyle = "#0e3a56";
    x.fillRect(l, t, sw, sh * 0.16);
    x.strokeStyle = "#174b66";
    x.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(l + 14, t + sh * (0.16 + i * 0.13)); x.lineTo(l + sw * 0.68, t + sh * (0.16 + i * 0.13)); x.stroke(); }
    for (const [color, high, wave] of [["#5fe0ff", 0.42, 0.05], ["#ffd24a", 0.66, 0.03]] as const) {
      x.strokeStyle = color;
      x.lineWidth = 4;
      x.beginPath();
      for (let i = 0; i <= 60; i++) {
        const k = i / 60, y = t + sh * (0.9 - (0.9 - high) * (1 - Math.exp(-k * 6)) + Math.sin(k * 17) * wave * k);
        if (i) x.lineTo(l + 14 + k * (sw * 0.68 - 14), y);
        else x.moveTo(l + 14, y);
      }
      x.stroke();
    }
    for (let i = 0; i < 3; i++) { x.fillStyle = ["#1c6f93", "#1c6f93", "#2f9a62"][i]; x.fillRect(l + sw * 0.74, t + sh * (0.26 + i * 0.23), sw * 0.2, sh * 0.15); }
  });
  screen(0.06, -0.3, 0.26, 0.2, (l, t, sw, sh) => {
    for (let i = 0; i < 3; i++) { x.fillStyle = "#3f8fb0"; x.fillRect(l + sw * 0.1, t + sh * (0.18 + i * 0.25), sw * [0.8, 0.55, 0.68][i], sh * 0.1); }
  });
  screen(0.46, -0.3, 0.2, 0.2, (l, t, sw, sh) => {
    x.fillStyle = "#6fd98c";
    x.fillRect(l + sw * 0.14, t + sh * 0.24, sw * 0.72, sh * 0.13);
    x.fillStyle = "#e06a5c";
    x.fillRect(l + sw * 0.14, t + sh * 0.56, sw * 0.46, sh * 0.13);
  });
  return c.transferToImageBitmap();
}
