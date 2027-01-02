/**
 * How far a surface goes through itself: the length of all lines in which two of its triangles cross.
 * Triangles of one panel, or with a corner in common, are not compared. Every edge is held against every
 * plane, with nothing from the engine but the places of the corners.
 */
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** Where a triangle meets the plane from which its corners have these distances, along a direction. */
function span(corners, distances, along) {
  const ends = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    if (distances[i] < 0 === distances[j] < 0) continue;
    const part = distances[i] / (distances[i] - distances[j]);
    ends.push(dot(along, corners[i]) + part * dot(along, minus(corners[j], corners[i])));
  }
  return ends.sort((a, b) => a - b);
}

/** Triangles are three numbers of points and the number of their panel. What only touches, to `least`, counts as apart. */
export function crossings(points, triangles, least = 0.05) {
  const all = triangles.map(([a, b, c, panel]) => {
    const corners = [points[a], points[b], points[c]];
    const normal = cross(minus(corners[1], corners[0]), minus(corners[2], corners[0]));
    const size = Math.hypot(...normal) || 1;
    const sides = [0, 1, 2].map((axis) => corners.map((corner) => corner[axis]));
    return {
      ids: [a, b, c],
      panel,
      corners,
      normal: normal.map((v) => v / size),
      low: sides.map((side) => Math.min(...side)),
      high: sides.map((side) => Math.max(...side)),
    };
  });
  all.sort((p, q) => p.low[0] - q.low[0]);
  let length = 0;
  let open = [];
  for (const one of all) {
    open = open.filter(({ high }) => high[0] >= one.low[0]);
    for (const other of open) {
      if (one.panel === other.panel || one.ids.some((id) => other.ids.includes(id))) continue;
      if ([1, 2].some((k) => one.low[k] > other.high[k] || other.low[k] > one.high[k])) continue;
      const from = one.corners.map((p) => dot(other.normal, minus(p, other.corners[0])));
      const to = other.corners.map((p) => dot(one.normal, minus(p, one.corners[0])));
      const deep = [from, to].map((far) => Math.min(Math.max(...far), -Math.min(...far)));
      if (Math.min(...deep) < least) continue;
      const line = cross(one.normal, other.normal);
      const size = Math.hypot(...line);
      if (size < 1e-6) continue;
      const along = line.map((v) => v / size);
      const [p, q] = [span(one.corners, from, along), span(other.corners, to, along)];
      length += Math.max(0, Math.min(p[1], q[1]) - Math.max(p[0], q[0]));
    }
    open.push(one);
  }
  return length;
}

/** The same for a sheet on its way: for every moment, the length of paper in paper. */
export function inItself({ points, faces }, facetOf, { frames, count }) {
  const triangles = faces.flatMap((ring, face) =>
    face ? ring.slice(2).map((c, i) => [ring[0], ring[i + 1], c, facetOf[face]]) : [],
  );
  return Array.from({ length: count }, (_, k) => {
    const start = 3 * k * points.length;
    const now = points.map((_, i) => [...frames.subarray(start + 3 * i, start + 3 * i + 3)]);
    return crossings(now, triangles);
  });
}
