/// <reference lib="webworker" />
import { serve } from "../desk";
import { linker } from "./work";

serve(linker);
