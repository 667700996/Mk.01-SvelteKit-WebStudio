/** Standing where a whole thing is in the picture, whatever its shape and the shape of the stage. */

/**
 * For points as they are seen, x to the right, y up and z towards the viewer: how much has to be in
 * view above and below the middle, the distance, and where the middle is. The picture of a point is
 * ((x, y) * distance / (distance - z) - middle) / tall.
 */
export function framed(
  points: [x: number, y: number, z: number][],
  { aspect, label = 0, far = 5 }: { aspect: number; label?: number; far?: number },
): [tall: number, away: number, across: number, up: number] {
  let view: [number, number, number, number] = [1, 1, 0, 0];
  let tall = Math.max(...points.flatMap(([x, y]) => [Math.abs(x) / aspect, Math.abs(y)]), 1e-6);
  // How much is seen depends on the distance, and the other way round.
  for (let round = 0; round < 6; round++) {
    const away = far * Math.max(tall, 0.6 * tall * aspect);
    const seen = points.map(([x, y, z]) => [(x * away) / (away - z), (y * away) / (away - z)]);
    const [left, right] = [Math.min(...seen.map(([x]) => x)), Math.max(...seen.map(([x]) => x))];
    const [low, high] = [Math.min(...seen.map(([, y]) => y)), Math.max(...seen.map(([, y]) => y))];
    tall = Math.max((right - left) / 2 / aspect, (high - low) / 2 / (1 - label));
    view = [tall, away, (left + right) / 2, (low + high) / 2 + tall * label];
  }
  return view;
}
