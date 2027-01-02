/** For the browser tests, which are checked. The tools themselves are not. */
export function bundle(modules: readonly string[], name?: string): Promise<string>;
export function load(modules: readonly string[]): Promise<unknown>;
