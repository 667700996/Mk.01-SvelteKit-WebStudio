/// <reference lib="webworker" />
import { serve } from "../desk";
import { sums } from "./sum";

serve(sums);
