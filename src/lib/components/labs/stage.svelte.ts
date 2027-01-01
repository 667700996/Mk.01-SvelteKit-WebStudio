/**
 * What every lab keeps about its canvas: the scene on it, how fast it runs, and what to say when it
 * cannot. A lab adds what is its own: how its scene is made, and what else happens when it comes or
 * goes.
 */
import { untrack } from "svelte";
import type { Attachment } from "svelte/attachments";
import type { mountScene } from "$lib/engine/gl";

/** Handed over by the lab, so that a lab that fetches its scene fetches the GPU's toolkit with it. */
type Mount = typeof mountScene;
type Create<S> = (canvas: HTMLCanvasElement) => S;

interface Hooks {
  /** At first, and again whenever a lost context has come back. */
  start?(): void;
  lost?(): void;
  /** The canvas has left the page, and the lab may still be there. */
  gone?(): void;
}

export class Stage<S extends { destroy(): void }> {
  /** Not a state: nothing is to run again because a scene came or went. */
  scene: S | null = null;
  unsupported = $state<string | null>(null);
  paused = $state(false);
  fps = $state(0);
  #hooks: Hooks;
  #timer = 0;

  constructor(hooks: Hooks = {}) {
    this.#hooks = hooks;
    $effect(() => () => clearTimeout(this.#timer));
  }

  /** For the canvas of a scene that is there already. */
  mount(mount: Mount, create: Create<S>): Attachment<HTMLCanvasElement> {
    return (canvas) => untrack(() => this.#leaving(this.#begin(canvas, mount, create)));
  }

  /** For the canvas of a scene that is only fetched when somebody opens it. */
  fetch(load: () => Promise<[Mount, Create<S>]>, failure: string): Attachment<HTMLCanvasElement> {
    return (canvas) =>
      untrack(() => {
        let gone = false;
        let stop = () => {};
        load().then(
          (scene) => {
            if (!gone) stop = this.#begin(canvas, ...scene);
          },
          () => {
            if (!gone) this.unsupported = failure;
          },
        );
        return this.#leaving(() => {
          gone = true;
          stop();
        });
      });
  }

  /** Does it after a while, unless something else is asked for in the meantime. */
  later(begin: () => void, delay = 0) {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(begin, delay);
  }

  #begin(canvas: HTMLCanvasElement, mount: Mount, create: Create<S>) {
    return mount<S>(canvas, () => (this.scene = create(canvas)), {
      start: () => {
        this.paused = false;
        this.#hooks.start?.();
      },
      lost: () => {
        this.#rest();
        this.paused = true;
        this.#hooks.lost?.();
      },
      fail: (reason) => (this.unsupported = reason),
    });
  }

  #leaving(stop: () => void) {
    return () => {
      stop();
      this.#rest();
      this.paused = false;
      this.unsupported = null;
      this.#hooks.gone?.();
    };
  }

  #rest() {
    this.scene = null;
    this.fps = 0;
  }
}
