/** How the lab says what was found: in numbers, in a few words over the picture, and aloud. */
import { ALL } from "$lib/engine/linkage/points";
import type { LinkageStatus } from "$lib/engine/linkage/scene";

export const many = (v: number, one: string, more = `${one}s`) =>
  `${v.toLocaleString("en")} ${v === 1 ? one : more}`;
export const families = (v: number) => many(v, "family", "families");
/** Some machines are longer than a town. */
export const long = (v: number) =>
  v >= 1e6
    ? `${(v / 1e6).toFixed(0)} km`
    : v >= 1e4
      ? `${(v / 1e3).toFixed(0)} m`
      : `${v.toFixed(0)} mm`;
export const small = (v: number) => {
  const power = Math.ceil(Math.log10(Math.max(v, 1e-15)));
  return `10${[...String(power)].map((sign) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(sign)]).join("")} mm`;
};
/** Points by their number, as in 3, 4 and 7. */
export const numbered = (list: readonly number[]) =>
  list
    .map((i) => i + 1)
    .join(", ")
    .replace(/, (\d)$/, " and $1");
export const ofAll = (v: number) => `${v.toLocaleString("en")} of ${ALL.toLocaleString("en")}`;

/** Those that did not arrive. Among them there may be machines. */
export const lostIn = (status: LinkageStatus | null) =>
  status?.phase === "ready" ? ALL - status.arrived : 0;

/** Over the picture: where the search is, or which machine of how many is on show. */
export function readoutOf(status: LinkageStatus | null, pick: number, here: number) {
  if (!status || status.phase === "finding") return ofAll(status?.arrived ?? 0);
  const { phase, known, giving } = status;
  if (phase === "counting") return `${families(known.at(-1)!)} known`;
  if (phase === "pulled") return "Let go to search";
  if (phase === "failed") return "Nothing loaded";
  if (giving) return `${Math.round((100 * giving.tries) / giving.of)} % tried`;
  return here ? `Machine ${pick + 1} of ${here}` : "No machine";
}

/** For those who do not see the picture. Nothing while it goes on. */
export function spokenOf(status: LinkageStatus | null) {
  if (!status || status.phase === "finding" || status.phase === "pulled") return "";
  if (status.phase === "counting") return "Counting all machines from nothing.";
  if (status.phase === "failed") return "The search has failed.";
  if (status.giving) return "Looking for points close by.";
  const lost = lostIn(status);
  const short = lost ? ` ${families(lost)} could not be followed to these points.` : "";
  const [exist, whole, order, crank, built] = status.counts;
  if (!exist)
    return `${lost ? "No machine was found" : "No machine of four bars can exist"} for these points.${short}`;
  const said = [`${families(exist)} of machines can exist for these points`];
  said.push(
    whole
      ? `${whole} ${whole === 1 ? "meets" : "meet"} all nine in one go`
      : "None meets all nine in one go",
  );
  if (whole) said.push(order ? `${order} in their order` : "None in their order");
  if (order)
    said.push(
      crank
        ? `A motor can drive ${crank} of those, and ${built || "none"} can be built`
        : "No motor can drive any of those",
    );
  return `${said.join(". ")}.${short}`;
}
