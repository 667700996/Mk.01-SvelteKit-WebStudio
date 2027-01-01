/**
 * Nine points and a machine of four bars, as equations.
 *
 * Two arms stand on the table at a and b. A plate joins their ends, and carries the pen. Seen from the
 * pen, the ends of the arms are at x and y while the pen is on the first point. When it is on another,
 * d further on, the plate has turned by some angle, and the arms are still as long as before:
 *
 *   |d + t x − a| = |x − a|    and    |d + t y − b| = |y − b|,    with t on the unit circle
 *
 * Every length is written with a number and its conjugate, and then the conjugates are let go: X, A,
 * Y, B, D and T are numbers of their own. What was geometry becomes polynomials, and those have a
 * fixed number of answers over the complex numbers. Each equation is linear in t and T:
 *
 *   p t + q T + r = 0    with p = x (D − A),  q = X (d − a),  r = d D − a (D − X) − A (d − x)
 *
 * Two of them give t and T, and t T = 1 is what is left. One equation for each further point, eight
 * in all, for eight unknowns.
 */
import { createTracker, type Equations } from "../ground/homotopy";
import type { Point } from "../ground/planar";
import { easier } from "./cognates";
import { UNKNOWNS } from "./numbers";

/** More points than these cannot be asked of four bars, and fewer leave endlessly many machines. */
export const POINTS = 9;
/** d D for every point but the first. */
export const GIVENS = 2 * (POINTS - 1);
/**
 * How many machines there are for nine points, counted in threes: every path is drawn by three of
 * them. Wampler, Morgan and Sommese found this number in 1992, and count.ts finds it again.
 */
export const ALL = 1442;

/** What is given for nine points in the plane: there, D is the conjugate of d. */
export function givenBy(points: readonly Point[]): Float64Array {
  const given = new Float64Array(2 * GIVENS);
  for (let j = 1; j < POINTS; j++) {
    const [x, y] = [points[j][0] - points[0][0], points[j][1] - points[0][1]];
    given.set([x, y, x, -y], 4 * (j - 1));
  }
  return given;
}

/** The equations, written out, since it is done some five hundred times for each of 1,442 paths. */
const ninePoints: Equations = {
  easier,
  unknowns: UNKNOWNS,
  givens: GIVENS,
  at(z, given, values, slopes, way, drift) {
    const xr = z[0];
    const xi = z[1];
    const Xr = z[2];
    const Xi = z[3];
    const ar = z[4];
    const ai = z[5];
    const Ar = z[6];
    const Ai = z[7];
    const yr = z[8];
    const yi = z[9];
    const Yr = z[10];
    const Yi = z[11];
    const br = z[12];
    const bi = z[13];
    const Br = z[14];
    const Bi = z[15];
    for (let j = 0; j < UNKNOWNS; j++) {
      const dr = given[4 * j];
      const di = given[4 * j + 1];
      const Dr = given[4 * j + 2];
      const Di = given[4 * j + 3];
      // d − a, D − A, and so on.
      const dar = dr - ar;
      const dai = di - ai;
      const DAr = Dr - Ar;
      const DAi = Di - Ai;
      const dbr = dr - br;
      const dbi = di - bi;
      const DBr = Dr - Br;
      const DBi = Di - Bi;
      const dxr = dr - xr;
      const dxi = di - xi;
      const DXr = Dr - Xr;
      const DXi = Di - Xi;
      const dyr = dr - yr;
      const dyi = di - yi;
      const DYr = Dr - Yr;
      const DYi = Di - Yi;
      // p, q and r of the first arm, and of the second.
      const pr = xr * DAr - xi * DAi;
      const pi = xr * DAi + xi * DAr;
      const qr = Xr * dar - Xi * dai;
      const qi = Xr * dai + Xi * dar;
      const Pr = yr * DBr - yi * DBi;
      const Pi = yr * DBi + yi * DBr;
      const Qr = Yr * dbr - Yi * dbi;
      const Qi = Yr * dbi + Yi * dbr;
      const ddr = dr * Dr - di * Di;
      const ddi = dr * Di + di * Dr;
      const rr = ddr - (ar * DXr - ai * DXi) - (Ar * dxr - Ai * dxi);
      const ri = ddi - (ar * DXi + ai * DXr) - (Ar * dxi + Ai * dxr);
      const Rr = ddr - (br * DYr - bi * DYi) - (Br * dyr - Bi * dyi);
      const Ri = ddi - (br * DYi + bi * DYr) - (Br * dyi + Bi * dyr);
      // t = u / e and T = v / e, so the equation is u v − e² = 0.
      const ur = qr * Rr - qi * Ri - Qr * rr + Qi * ri;
      const ui = qr * Ri + qi * Rr - Qr * ri - Qi * rr;
      const vr = rr * Pr - ri * Pi - Rr * pr + Ri * pi;
      const vi = rr * Pi + ri * Pr - Rr * pi - Ri * pr;
      const er = pr * Qr - pi * Qi - Pr * qr + Pi * qi;
      const ei = pr * Qi + pi * Qr - Pr * qi - Pi * qr;
      values[2 * j] = ur * vr - ui * vi - er * er + ei * ei;
      values[2 * j + 1] = ur * vi + ui * vr - 2 * er * ei;
      if (!slopes) continue;
      // By p: −u R − 2 e Q.  By q: v R + 2 e P.  By r: u P − v Q.  The second arm is the mirror of it.
      const e2r = 2 * er;
      const e2i = 2 * ei;
      const byPr = -(ur * Rr - ui * Ri) - (e2r * Qr - e2i * Qi);
      const byPi = -(ur * Ri + ui * Rr) - (e2r * Qi + e2i * Qr);
      const byQr = vr * Rr - vi * Ri + (e2r * Pr - e2i * Pi);
      const byQi = vr * Ri + vi * Rr + (e2r * Pi + e2i * Pr);
      const byRr = ur * Pr - ui * Pi - (vr * Qr - vi * Qi);
      const byRi = ur * Pi + ui * Pr - (vr * Qi + vi * Qr);
      const byP2r = ur * rr - ui * ri + (e2r * qr - e2i * qi);
      const byP2i = ur * ri + ui * rr + (e2r * qi + e2i * qr);
      const byQ2r = -(vr * rr - vi * ri) - (e2r * pr - e2i * pi);
      const byQ2i = -(vr * ri + vi * rr) - (e2r * pi + e2i * pr);
      const byR2r = vr * qr - vi * qi - (ur * pr - ui * pi);
      const byR2i = vr * qi + vi * qr - (ur * pi + ui * pr);
      const o = 2 * UNKNOWNS * j;
      // By x: p changes by D − A, and r by A. And so on.
      slopes[o] = byPr * DAr - byPi * DAi + byRr * Ar - byRi * Ai;
      slopes[o + 1] = byPr * DAi + byPi * DAr + byRr * Ai + byRi * Ar;
      slopes[o + 2] = byQr * dar - byQi * dai + byRr * ar - byRi * ai;
      slopes[o + 3] = byQr * dai + byQi * dar + byRr * ai + byRi * ar;
      slopes[o + 4] = byQi * Xi - byQr * Xr + byRi * DXi - byRr * DXr;
      slopes[o + 5] = -byQr * Xi - byQi * Xr - byRr * DXi - byRi * DXr;
      slopes[o + 6] = byPi * xi - byPr * xr + byRi * dxi - byRr * dxr;
      slopes[o + 7] = -byPr * xi - byPi * xr - byRr * dxi - byRi * dxr;
      slopes[o + 8] = byP2r * DBr - byP2i * DBi + byR2r * Br - byR2i * Bi;
      slopes[o + 9] = byP2r * DBi + byP2i * DBr + byR2r * Bi + byR2i * Br;
      slopes[o + 10] = byQ2r * dbr - byQ2i * dbi + byR2r * br - byR2i * bi;
      slopes[o + 11] = byQ2r * dbi + byQ2i * dbr + byR2r * bi + byR2i * br;
      slopes[o + 12] = byQ2i * Yi - byQ2r * Yr + byR2i * DYi - byR2r * DYr;
      slopes[o + 13] = -byQ2r * Yi - byQ2i * Yr - byR2r * DYi - byR2i * DYr;
      slopes[o + 14] = byP2i * yi - byP2r * yr + byR2i * dyi - byR2r * dyr;
      slopes[o + 15] = -byP2r * yi - byP2i * yr - byR2r * dyi - byR2i * dyr;
      if (!way || !drift) continue;
      // By d: q changes by X, and r by D − A. By D: p by x, and r by d − a.
      const bydr =
        byQr * Xr -
        byQi * Xi +
        byRr * DAr -
        byRi * DAi +
        byQ2r * Yr -
        byQ2i * Yi +
        byR2r * DBr -
        byR2i * DBi;
      const bydi =
        byQr * Xi +
        byQi * Xr +
        byRr * DAi +
        byRi * DAr +
        byQ2r * Yi +
        byQ2i * Yr +
        byR2r * DBi +
        byR2i * DBr;
      const byDr =
        byPr * xr -
        byPi * xi +
        byRr * dar -
        byRi * dai +
        byP2r * yr -
        byP2i * yi +
        byR2r * dbr -
        byR2i * dbi;
      const byDi =
        byPr * xi +
        byPi * xr +
        byRr * dai +
        byRi * dar +
        byP2r * yi +
        byP2i * yr +
        byR2r * dbi +
        byR2i * dbr;
      const [gr, gi, Gr, Gi] = [way[4 * j], way[4 * j + 1], way[4 * j + 2], way[4 * j + 3]];
      drift[2 * j] = -(bydr * gr - bydi * gi + byDr * Gr - byDi * Gi);
      drift[2 * j + 1] = -(bydr * gi + bydi * gr + byDr * Gi + byDi * Gr);
    }
  },
};

export const tracker = createTracker(ninePoints);
