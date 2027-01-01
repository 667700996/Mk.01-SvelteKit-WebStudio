/** The pieces that a visitor keeps, in the browser's own database. Nothing leaves the machine. */
import type { Kind } from "$lib/engine/commission/kinds";

export interface Kept {
  name: string;
  kind: Kind;
  said: string;
  bytes: Uint8Array<ArrayBuffer>;
  /** When it was put here. */
  at: number;
}

const STORE = "pieces";
let opening: Promise<IDBDatabase> | null = null;
const answer = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

function open() {
  opening ??= (() => {
    const request = indexedDB.open("mk-01", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "name" });
    return answer(request);
  })();
  return opening;
}
const store = async (mode: IDBTransactionMode) =>
  (await open()).transaction(STORE, mode).objectStore(STORE);

/** What is on the shelf, the newest first. A browser that keeps nothing has an empty one. */
export async function shelf(): Promise<Kept[]> {
  try {
    const all: Kept[] = await answer((await store("readonly")).getAll());
    return all.sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}
export const keep = async (piece: Kept) =>
  void (await answer((await store("readwrite")).put(piece)));
export const drop = async (name: string) =>
  void (await answer((await store("readwrite")).delete(name)));
