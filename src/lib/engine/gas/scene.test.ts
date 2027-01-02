import { describe, expect, it } from "vitest";
import { createFlight, type Flown } from "./flight";
import { REACH } from "./layout";
import { marbleAt } from "./places";
import { createStory } from "./story";

const moment = (time: number) => ({ type: "back", time, spread: 0.5 }) as Flown;
const times = (moments: readonly Flown[]) => moments.map(({ time }) => time);

describe("the way back", () => {
  it("shows every moment once, when its time has come", () => {
    const flight = createFlight();
    flight.start();
    [0, -10, -20].forEach((time) => flight.add(moment(time)));
    expect(flight.unseen).toBe(true);
    expect(times(flight.pass(-12))).toEqual([0, -10]);
    expect(flight.unseen).toBe(false);
    expect(flight.pass(-19)).toEqual([]);
    flight.add(moment(-30));
    expect(times(flight.pass(-40))).toEqual([-20, -30]);
    flight.land();
    expect(flight.flying).toBe(false);
  });

  it("is not flown where no motion is wanted, but is known all the same", () => {
    const flight = createFlight();
    flight.add(moment(0));
    expect(flight.pass(-40)).toEqual([]);
    expect(times(flight.moments)).toEqual([0]);
  });
});

describe("the story", () => {
  const mean = (curve: Float32Array) => [curve.at(0), curve[100], curve.at(-1)];

  it("parts at a nudge, keeps what would have been, and joins again", () => {
    const { curve, ...story } = createStory();
    story.mark({ time: -REACH, spread: 0.75 });
    story.mark({ time: 0, spread: 0.25 });
    expect(mean(curve.shown)).toEqual([0.75, 0.25, NaN]);
    story.part();
    story.stray({ time: 0, spread: 0.5 });
    expect(mean(curve.shown)).toEqual([NaN, 0.5, NaN]);
    expect(mean(curve.still)).toEqual([0.75, 0.25, NaN]);
    story.join();
    expect(mean(curve.shown)).toEqual([0.75, 0.25, NaN]);
  });
});

describe("a click", () => {
  it("means the nearest marble, unless all are far away", () => {
    const places = [10, 10, 14, 10, 40, 40];
    expect(marbleAt(places, 12.5, 10)).toBe(1);
    expect(marbleAt(places, 10, 14)).toBe(0);
    expect(marbleAt(places, 25, 25)).toBe(-1);
  });
});
