/**
 * Posts beside a word, for the sake of the others. Where a word has no ink at some height there is
 * no solid, and every other word loses that height too: above a dash that is nearly everything. Two
 * posts, one on each side of such a word, give the others something to stand on.
 */
import { judge, setOut, type Size } from "./arrange";
import { FINE, type Letter, type Lettering } from "./letters";

/** How wide a post is, in shares of the width. */
const WIDE = 0.1;
/** The room beside it: enough that a dash does not become an H, as far as the word leaves any. */
const ROOM = { least: 0.035, most: 0.1 };
/** Posts are set up while some word loses more than this share of itself before any letter has
 * moved. Three words come round by moving up to about a third; two have nothing to move for. */
const BEYOND_MOVING = 0.3;
const BEYOND_WORDS = 0.02;

function propped({ letters, tall, share }: Lettering): Lettering {
  const natural = letters.reduce((sum, { gap, wide }) => sum + gap + wide, 0);
  const scale = natural / share;
  const post = (gap: number): Letter => ({
    ink: new Uint8Array(FINE * tall).fill(255),
    wide: WIDE * scale,
    gap,
    post: true,
  });
  const beside = Math.min(ROOM.most, Math.max(ROOM.least, (1 - share) / 2 - WIDE));
  const room = beside * scale;
  const [first, ...rest] = letters;
  return {
    letters: [post(0), { ...first, gap: room }, ...rest, post(room)],
    tall,
    share: Math.min(1, share + 2 * (WIDE + beside)),
  };
}

/** The words, with posts beside those where they help the most, for as long as it takes. */
export function prop(words: Lettering[], size: Size): Lettering[] {
  if (words.length < 2) return words;
  const limit = words.length > 2 ? BEYOND_MOVING : BEYOND_WORDS;
  const judged = (set: Lettering[]) => ({ set, ...judge(set, set.map(setOut), size) });
  let now = judged(words);
  while (now.worst > limit) {
    const better = now.set
      .flatMap((word, k) => (word.letters[0].post ? [] : [judged(now.set.with(k, propped(word)))]))
      .reduce((a, b) => (b.missing < a.missing ? b : a), now);
    if (better === now) break;
    now = better;
  }
  return now.set;
}
