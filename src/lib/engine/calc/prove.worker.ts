/// <reference lib="webworker" />
/** Proves how far an answer can go off the main thread, so that a drag never waits for it. */
import { serve } from "../desk";
import { prove } from "./question";

serve(prove);
