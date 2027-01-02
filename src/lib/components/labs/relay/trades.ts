/** Who stands in the line, which lab each of them comes from, and what they do with a picture. */
import type { HandName } from "$lib/engine/relay/stations";
import { media, type Medium } from "../word";

export const trades: Record<HandName, { medium: Medium["name"]; does: string; taken: string }> = {
  machine: {
    medium: "Machine",
    does: "finds lines in it, cuts three cams that take a pen along them, and turns the crank",
    taken: "Cams cut in the outline of the picture",
  },
  marbles: {
    medium: "Marbles",
    does: "fills it with marbles, runs time back until they are a gas, and lets them come together",
    taken: "Marbles that begin in the picture",
  },
  sound: {
    medium: "Sound",
    does: "finds a sound that looks like it, and draws that sound",
    taken: "The picture played as a groove",
  },
  glass: {
    medium: "Light",
    does: "shapes a pane of glass that throws it on a table, and sends 600,000 rays through",
    taken: "Glass as thick as the picture is dark",
  },
  life: {
    medium: "Life",
    does: "lays it out in cells, finds what they were before in the Game of Life, and lets that live on",
    taken: "The cells of the picture, living on",
  },
  solid: {
    medium: "Shadow",
    does: "carves a solid that has it in its shadow, on posts where a piece would hang in the air, and puts it in the light",
    taken: "The picture as a floor plan, with walls on it",
  },
};
export const mediumOf = (hand: HandName) => media.find(({ name }) => name === trades[hand].medium)!;
