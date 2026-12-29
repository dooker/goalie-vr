// The play area drawn in the headset. Outside it the headset takes the picture away, and no web page can
// prevent that. So: know its size, warn when it is too small for a goalie, and show its edge on the ice.
export const MIN_AREA = 1.8; // metres; Meta recommends 2 x 2 for moving around

// Width and length of the smallest box around the outline, at any angle. null = size unknown.
export function areaSize(points) {
  if (!points || points.length < 3) return null;
  let best = null;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length], l = Math.hypot(q.x - p.x, q.z - p.z); if (l < 1e-4) return;
    const ux = (q.x - p.x) / l, uz = (q.z - p.z) / l, along = points.map(v => v.x * ux + v.z * uz), across = points.map(v => v.z * ux - v.x * uz);
    const a = Math.max(...along) - Math.min(...along), b = Math.max(...across) - Math.min(...across);
    if (!best || a * b < best.w * best.l) best = { w: Math.min(a, b), l: Math.max(a, b) };
  });
  return best;
}
export const tooSmall = size => !size || size.w < MIN_AREA;

// A flat band along the outline, as triangles for a BufferGeometry.
export function outline(points, wide = 0.03, y = 0.012) {
  const v = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length], l = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = -(q.z - p.z) / l * wide / 2, nz = (q.x - p.x) / l * wide / 2;
    const a = [p.x + nx, y, p.z + nz], b = [p.x - nx, y, p.z - nz], c = [q.x + nx, y, q.z + nz], d = [q.x - nx, y, q.z - nz]; v.push(...a, ...b, ...c, ...c, ...b, ...d);
  });
  return v;
}
