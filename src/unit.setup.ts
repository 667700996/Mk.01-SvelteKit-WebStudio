/**
 * The runner listens for tests between the turns of the event loop, and gives up after a minute.
 * Some of these compute for longer without a pause.
 */
import { afterEach } from "vitest";
import { breath } from "./unit";

afterEach(breath);
