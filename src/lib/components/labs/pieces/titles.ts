import type { Kind } from "$lib/engine/commission/kinds";

/** What a piece is, for people. */
export const titles: Record<Kind, string> = {
  marbles: "Gas",
  glass: "Glass",
  machine: "Cams",
  sound: "Sound",
  life: "Cells",
  solid: "Solid",
};
/** What is drawn on its poster, line by line. */
export const drawn: Record<Kind, string> = {
  marbles: "Each line is where one goes next, violet if slow, green if fast",
  glass: "Every line joins points where the glass is equally thick",
  machine: "Three rims, cut again and again towards the shaft",
  sound: "All of its samples, line under line",
  life: "Every live cell, larger where it has more neighbours",
  solid: "The solid from above, blue at the top and green further down",
};
/** What happens when one lets it. */
export const happens: Record<Kind, string> = {
  marbles: "The marbles come together",
  glass: "The pane rises into focus",
  machine: "The crank turns once",
  sound: "Each line falls apart into its pitches",
  life: "The cells live on",
  solid: "The solid turns its front to you",
};
