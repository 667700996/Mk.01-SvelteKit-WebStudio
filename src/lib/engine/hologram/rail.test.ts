import { describe, expect, it } from "vitest";
import { createRail } from "./rail";

const PLACES = [0.12, 0.18, 0.36];

/** A card on its rail, and every place where it has stood still for a while. */
function setUp() {
  const card = { away: PLACES[0], stops: [] as number[] };
  const rail = createRail(PLACES, card.away, (away) => (card.away = away));
  const wait = (seconds: number, worded: ((place: number) => boolean) | null = () => true) => {
    for (let t = 0; t < seconds; t += 0.05) {
      const before = card.away;
      rail.pass(0.05, worded);
      if (card.away === before && card.stops.at(-1) !== before) card.stops.push(before);
    }
  };
  return { card, rail, wait };
}

describe("the card on its rail", () => {
  it("goes round once by itself, and stays at the last place", () => {
    const { card, rail, wait } = setUp();
    wait(12);
    expect(card.stops).toEqual(PLACES);
    expect(rail.busy).toBe(false);
  });

  it("waits until there is something to read, and passes places that have no word", () => {
    const { card, rail, wait } = setUp();
    wait(12, null);
    expect(card.stops).toEqual([PLACES[0]]);
    expect(rail.busy).toBe(true);
    wait(12, (place) => place !== 1);
    expect(card.stops).toEqual([PLACES[0], PLACES[2]]);
  });

  it("rests nowhere when no other place has a word", () => {
    const { card, rail, wait } = setUp();
    wait(4, () => false);
    expect(card.away).toBe(PLACES[0]);
    expect(rail.busy).toBe(false);
  });

  it("stops where it is when somebody takes over, and does not start again", () => {
    const { card, rail, wait } = setUp();
    wait(2.2);
    expect(card.away).toBeGreaterThan(PLACES[0]);
    expect(card.away).toBeLessThan(PLACES[1]);
    const here = card.away;
    rail.takeOver();
    wait(12);
    expect(card.away).toBe(here);
  });

  it("is sent from wherever a hand has left it, without a jump, and gets there exactly", () => {
    const { card, rail, wait } = setUp();
    rail.takeOver();
    expect(rail.found(0.3)).toBe(true);
    expect(rail.found(0.3)).toBe(false);
    rail.slideTo(1);
    rail.pass(0.05, null);
    expect(card.away).toBeLessThan(0.3);
    expect(card.away).toBeGreaterThan(0.29);
    wait(2);
    expect(card.away).toBe(PLACES[1]);
  });

  it("can be there at once, for those who do not want to see it move", () => {
    const { card, rail } = setUp();
    rail.slideTo(2);
    rail.arrive();
    expect(card.away).toBe(PLACES[2]);
  });
});
