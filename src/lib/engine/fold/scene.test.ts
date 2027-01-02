import { describe, expect, it } from "vitest";
import { canvasOf, finish } from "../../../unit";
import type { Crew, CrewEvents } from "../desk";
import { project } from "../view";
import { CUT, OPEN } from "./act";
import { survey } from "./corridors";
import { linesOf } from "./creases";
import { createFinder } from "./finder";
import { glyphs, sheetOf } from "./letters";
import { motion } from "./motion";
import { createPlayer } from "./player";
import { fold } from "./search";
import type { Shape } from "./shape";
import { shownOf, sightOf } from "./sight";
import type { FoldNews } from "./work";

describe("the three acts", () => {
  const playing = () => {
    const params = { time: 0 };
    const heard: boolean[] = [];
    const player = createPlayer(params, { moved() {}, running: (is) => heard.push(is) });
    return { params, heard, player };
  };

  it("play to their end, in their time, and then begin anew", () => {
    const { params, heard, player } = playing();
    player.play();
    let seconds = 0;
    for (; player.running; seconds += 1 / 60) player.tick(1 / 60);
    expect(params.time).toBe(OPEN);
    // Three acts, and the rests before each of them.
    expect(seconds).toBeCloseTo(0.2 + 3.4 + 0.3 + 1.9 + 0.3 + 2.6, 0);
    expect(heard).toEqual([true, false]);
    player.play();
    expect(params.time).toBe(0);
  });

  it("stop where a hand has put them", () => {
    const { params, player } = playing();
    player.play();
    player.tick(1);
    params.time = 1.5;
    player.tick(1);
    expect(player.running).toBe(false);
    expect(params.time).toBe(1.5);
  });

  it("go on act by act where nothing is to move", () => {
    const { params, player } = playing();
    const seen = Array.from({ length: 4 }, () => {
      player.play(true);
      return params.time;
    });
    expect(seen).toEqual([1, 2, 3, 0]);
    expect(player.running).toBe(false);
  });
});

describe("the search on several sheets", () => {
  const searching = (sheets: number) => {
    const heard: string[] = [];
    const name = (kind: string) => (what: unknown) => void heard.push(`${kind} ${what}`);
    let crew!: CrewEvents<FoldNews>;
    const hire = (on: CrewEvents<FoldNews>): Crew<Shape> => {
      crew = on;
      return { start() {}, stop: () => void heard.push("stop") };
    };
    const finder = createFinder(
      {
        ...{ laid: name("laid"), folded: name("folded"), ready: name("ready") },
        looking: (roots, conflicts) => void heard.push(`looking ${roots} ${conflicts}`),
        moving: name("moving"),
        none: () => void heard.push("none"),
        failed() {},
      },
      hire,
    );
    finder.look(Array.from({ length: sheets }, () => ({}) as Shape));
    const tell = (part: number, type: FoldNews["type"], more = {}) =>
      crew.news(part, { type, sheet: part, motion: part, ...more } as unknown as FoldNews);
    return { heard, tell, crew };
  };

  it("takes the first one that folds, not the one that is done first", () => {
    const { heard, tell } = searching(3);
    tell(2, "folded");
    tell(2, "moved");
    tell(1, "folded");
    expect(heard).toEqual([]);
    tell(0, "none");
    tell(2, "moving", { share: 0.9 });
    tell(1, "moving", { share: 0.5 });
    tell(1, "moved");
    expect(heard).toEqual(["folded 1", "moving 0.5", "stop", "ready 1"]);
  });

  it("shows the lines of the likeliest sheet, and counts on all of them", () => {
    const { heard, tell } = searching(2);
    tell(1, "laid");
    tell(0, "laid");
    tell(1, "laid");
    tell(0, "looking", { roots: 2, conflicts: 5 });
    tell(1, "looking", { roots: 1, conflicts: 7 });
    expect(heard).toEqual(["laid 1", "laid 0", "looking 3 5", "looking 3 12"]);
  });

  it("says so when none of them folds, and a worker that broke down found nothing", () => {
    const { heard, tell, crew } = searching(2);
    tell(0, "none");
    crew.nothing!(1);
    crew.done();
    expect(heard).toEqual(["none"]);
  });
});

describe("the eye over the table", () => {
  it("sees all of the sheet, on its way, cut and open, however narrow the canvas", () => {
    const sheet = sheetOf(glyphs("L", ""), [1], 2);
    const { creased, flat, heights } = finish(fold(survey(linesOf(sheet))))!;
    const moves = finish(motion(creased, flat, heights));
    const shown = shownOf(creased, null, moves);
    for (const canvas of [canvasOf(1200, 500), canvasOf(300, 620)])
      for (let time = 0; time <= OPEN; time += 0.1)
        for (const turn of [0, 130]) {
          const { camera, frame, moment } = sightOf(canvas, shown, { time, turn });
          const k = 3 * Math.round(frame) * moves.points;
          // Once the paper is parted, half of it is no longer where the film has it.
          if (time > CUT - 0.8 && moment.apart) continue;
          for (let i = k; i < k + 3 * moves.points; i += 3) {
            const [x, y, z] = moves.frames.subarray(i, i + 3);
            const [u, v] = project(camera, canvas, [x, y, z]);
            expect(Math.min(u, canvas.clientWidth - u)).toBeGreaterThan(0);
            expect(Math.min(v, canvas.clientHeight - v)).toBeGreaterThan(0);
          }
        }
  });
});
