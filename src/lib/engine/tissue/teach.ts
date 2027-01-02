/**
 * The cells away from the page: docs/tools/teach-alphabet.mjs teaches them an alphabet, and
 * docs/tools/cell-proof.mjs checks the GPU against the reference, and what grows against the plain
 * ways.
 */
export { createGL } from "../gl";
export { mulberry32 } from "../random";
export { createCells } from "./cells";
export { judge } from "./judge";
export { careOf, planWord } from "./plan";
export { planted, teachOnce } from "./reference";
export {
  ALPHABET,
  BIAS_AT,
  blankRule,
  CHANNELS,
  HELD,
  OUT_AT,
  pack,
  RULE_SIZE,
  unpack,
} from "./rule";
