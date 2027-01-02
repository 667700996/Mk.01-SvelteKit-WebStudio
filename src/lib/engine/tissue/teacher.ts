/**
 * Teaches the rule one word, for as long as every frame allows. It knows how the class has come on,
 * and how large its steps are to be: small at first, then large, and smaller again towards the end.
 */
import type { Random } from "../random";
import type { Cells, School } from "./cells";
import type { Plan } from "./plan";

export const LESSONS = 600;
/** How far the rule is moved in a lesson, at most. */
const RATE = 0.002;
/** Lessons until the steps are as large as that, and the share of it that is left in the end. */
const WARM = 20;
const LEAST = 0.1;
/** A frame is quick, or late, in seconds. And so many pieces of a lesson are in one, first and at most. */
const FRAME = { quick: 1 / 40, late: 1 / 25 };
const PIECES = { first: 2, most: 24 };
/** Every so many lessons the class is measured, and this many such looks tell how it is. */
const LOOK = 5;
const LOOKS = 6;
/** Good enough to stop: the mean of all dishes in class, cut ones too. */
const GOOD = 0.07;

export const rateAt = (lessons: number) =>
  RATE *
  Math.min(1, (lessons + 1) / WARM) *
  Math.min(1, LEAST + 2 * (1 - LEAST) * (1 - lessons / LESSONS));

export function createTeacher(
  cells: Pick<Cells, "school">,
  random: Random,
  /** After so many lessons: how far off each look found the class, and whether that is good enough. */
  looked: (lessons: number, course: readonly number[], isGood: boolean) => void,
) {
  let school: School | null = null;
  let lesson: Generator<void> | null = null;
  let course: number[] = [];
  let pace = PIECES.first;

  const look = (mine: School) => {
    const { lessons } = mine;
    void mine.miss().then((off) => {
      if (mine !== school || !Number.isFinite(off)) return;
      course.push(off);
      const late = course.slice(-LOOKS);
      const mean = late.reduce((sum, v) => sum + v, 0) / late.length;
      looked(lessons, course, late.length === LOOKS && mean < GOOD);
    });
  };
  return {
    get school() {
      return school;
    },
    begin(plan: Plan) {
      school = cells.school(plan, random);
      [lesson, course, pace] = [null, [], PIECES.first];
    },
    leave() {
      school?.release();
      school = lesson = null;
    },
    /** Goes on for as long as a frame allows, if the last one took so many seconds. */
    pass(seconds: number) {
      if (seconds < FRAME.quick) pace = Math.min(PIECES.most, pace + 1);
      else if (seconds > FRAME.late) pace = Math.max(1, pace >> 1);
      for (let i = 0; i < pace && school; i++) {
        lesson ??= school.lesson(rateAt(school.lessons));
        if (!lesson.next().done) continue;
        lesson = null;
        if (school.lessons % LOOK === 0) look(school);
      }
    },
  };
}
