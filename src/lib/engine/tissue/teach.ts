/**
 * The cells away from the page: docs/tools/teach-alphabet.mjs teaches them an alphabet, and
 * docs/tools/cell-proof.mjs checks the GPU against the reference.
 */
export { createGL } from "../gl";
export { mulberry32 } from "../random";
export { createCells } from "./cells";
export { planWord } from "./plan";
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
