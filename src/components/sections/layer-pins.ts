// Five inner disks, top to bottom. The two end caps frame the stack.
// Project a point on each front rim using the same camera as sculpture.ts.
// Only the ends of the leader lines move, so the links stay easy to hit.
export const layerPins = [
  { x: -0.38, height: 0.54, row: 19, k: 2 },
  { x: -0.38, height: 0.24, row: 36, k: 1 },
  { x: 0.1, height: 0, row: 53, k: 0 },
  { x: 0.38, height: -0.24, row: 69, k: -1 },
  { x: 0.38, height: -0.54, row: 84, k: -2 },
] as const;

function rotate(x: number, y: number, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c] as const;
}

export function projectPin(
  layer: (typeof layerPins)[number],
  phase = 1,
  pan = 0,
  tilt = 0,
) {
  const { x, height, k } = layer;
  const t = Math.min(1, Math.max(0, (phase - 0.08) / 0.87));
  const lift = t * t * (3 - 2 * t);
  const radius = k === 0 ? 0.958 : 1;
  const depth = Math.sqrt(radius * radius - x * x - height * height);
  const [u, v] = rotate(
    x,
    height + k * (0.004 + 0.305 * lift),
    k * lift * 0.048,
  );
  const [pitched, z] = rotate(v, depth, 0.235 - 0.07 * phase + tilt * 0.09);
  const [px, py] = rotate(u, pitched, 0.525 - 1.14 * phase + pan * 0.09);
  // Labels only appear in the second half of the camera travel.
  const scale = (50 * (4.3 - lift * 1.64)) / (6 - z);
  return { x: 50 + px * scale, y: 50 - py * scale };
}

export function alignPins(
  lines: NodeListOf<SVGLineElement>,
  phase = 1,
  pan = 0,
  tilt = 0,
) {
  lines.forEach((line, index) => {
    const layer = layerPins[index];
    if (!layer) return;
    const pin = projectPin(layer, phase, pan, tilt);
    line.setAttribute("x2", pin.x.toFixed(2));
    line.setAttribute("y2", pin.y.toFixed(2));
  });
}
