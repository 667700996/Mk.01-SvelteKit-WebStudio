/**
 * Whoever runs the tests listens for them between the turns of the event loop, and gives up after a
 * minute. Some of these compute for longer than that without a pause, one after the other.
 */
import { afterEach } from "vitest";
import { breath } from "./unit";

afterEach(breath);
