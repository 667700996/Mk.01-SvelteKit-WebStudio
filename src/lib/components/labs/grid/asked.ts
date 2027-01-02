/** What the search through every order is asked first, and what Reset goes back to. */
import type { Question } from "$lib/engine/crdt/check";
import { RULES } from "$lib/engine/crdt/hlc";

export const ASKED: Question = { replicas: 2, writes: 3, times: 3, copies: 1, rules: RULES };

export const copyOf = (question: Question): Question => ({
  ...question,
  rules: { ...question.rules },
});
